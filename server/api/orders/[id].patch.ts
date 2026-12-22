/** 後台修改紀錄裡的取消原因，用來分辨是客人自己取消還是客服取消 */
const CUSTOMER_CANCEL_REASON = '客人於 LINE 自行取消'

interface OrderToCancel {
  status: string
  category?: string | null
  deliveryDate?: string | null
  paymentStatus?: string | null
  totalAmount?: number | null
}

/**
 * 客人修改自己的訂單，目前只開放「取消」。
 *
 * 後台的 PATCH 什麼欄位都收（付款狀態、件數、退款金額），那是給後台人員與
 * 金流回呼用的，因此送出的內容一律由這裡決定，不可把 body 轉發過去。
 */
export default defineEventHandler(async (event) => {
  const orderId = getRouterParam(event, 'id')

  if (!orderId) {
    throw createError({ statusCode: 400, message: '缺少訂單 ID' })
  }

  const order = await requireOwnOrder<OrderToCancel>(event, orderId)
  const body = await readBody<{ status?: unknown } | undefined>(event)

  if (body?.status !== 'cancelled') {
    throw createError({ statusCode: 400, message: '訂單僅能取消，其他修改請聯繫客服' })
  }

  if (isPlatformOrder(order)) {
    throw createError({ statusCode: 409, message: '此訂單的退改依原購買平台規定，請至原平台取消' })
  }

  if (!canSelfCancel(order)) {
    throw createError({ statusCode: 409, message: '此訂單目前無法自行取消，請聯繫客服' })
  }

  const isPaid = order.paymentStatus === 'paid'

  // 沒帶退款金額時後台會全額退，金額不明時寧可停下來由客服處理
  if (isPaid && order.totalAmount == null) {
    console.error('[orders.patch] 已付款訂單缺少金額，無法計算退款', { orderId })
    throw createError({ statusCode: 500, message: '無法計算退款金額，請聯繫客服' })
  }

  try {
    return await backstationFetch(`/api/orders/${orderId}`, {
      method: 'PATCH' as any,
      body: {
        status: 'cancelled',
        cancellationReason: CUSTOMER_CANCEL_REASON,
        refundAmount: isPaid ? refundAmountOf(order.totalAmount!) : undefined,
      },
    })
  }
  catch (error) {
    // 退款失敗時後台不會取消訂單，客人可以再試或找客服
    const fetchError = error as { statusCode?: number, data?: unknown }
    console.error('[orders.patch] Backstation rejected', {
      orderId,
      statusCode: fetchError.statusCode,
      backstationResponse: fetchError.data,
    })

    throw createError({ statusCode: 502, message: '取消失敗，請稍後再試，或聯繫客服處理' })
  }
})
