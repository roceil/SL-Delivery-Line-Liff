/** 行李交出去之前才開放線上付款；之後可能已在門市付現，須由客服確認，避免重複收款 */
const PAYABLE_STATUSES = ['pending', 'confirmed', 'assigned']

interface PayableOrder {
  status: string
  category?: string | null
  paymentStatus?: string | null
}

/** 這張訂單是否還在等客人線上付款；前端決定要不要顯示付款按鈕，後端用來把關 */
export function isAwaitingPayment(order: PayableOrder) {
  // 平台訂單的款項由平台收取
  if (isPlatformOrder(order))
    return false

  return order.paymentStatus === 'unpaid' && PAYABLE_STATUSES.includes(order.status)
}
