/** 行李交出去之前才能自行取消；須與訂單詳情頁 canCancel 的條件一致 */
const CANCELLABLE_STATUSES = ['pending', 'confirmed']

/**
 * 客人修改自己的訂單，目前只開放「取消」。
 *
 * 後台的 PATCH 什麼欄位都收（付款狀態、件數、退款金額），那是給後台人員與
 * 金流回呼用的，因此這裡只挑出取消需要的欄位，不可把 body 整包轉發。
 */
export default defineEventHandler(async (event) => {
  const orderId = getRouterParam(event, 'id')

  if (!orderId) {
    throw createError({ statusCode: 400, message: '缺少訂單 ID' })
  }

  const order = await requireOwnOrder<{ status: string }>(event, orderId)
  const body = await readBody<{ status?: unknown, cancellationReason?: unknown } | undefined>(event)

  if (body?.status !== 'cancelled') {
    throw createError({ statusCode: 400, message: '訂單僅能取消，其他修改請聯繫客服' })
  }

  if (!CANCELLABLE_STATUSES.includes(order.status)) {
    throw createError({ statusCode: 409, message: '訂單目前的狀態無法取消，請聯繫客服' })
  }

  const cancellationReason = typeof body.cancellationReason === 'string'
    ? body.cancellationReason.trim().slice(0, 200)
    : undefined

  try {
    return await backstationFetch(`/api/orders/${orderId}`, {
      method: 'PATCH' as any,
      body: { status: 'cancelled', cancellationReason },
    })
  }
  catch (error) {
    const fetchError = error as { statusCode?: number, data?: unknown }
    console.error('[orders.patch] Backstation rejected', {
      orderId,
      statusCode: fetchError.statusCode,
      backstationResponse: fetchError.data,
    })

    throw toBackstationError(error, '更新訂單失敗')
  }
})
