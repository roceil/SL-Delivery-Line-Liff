import type { BookingOrder } from '~/types/booking'

type OrderStatusInfo = Pick<BookingOrder, 'status' | 'category' | 'paymentStatus'>

const ORDER_STATUS_LABEL: Record<string, string> = {
  pending: '待確認',
  confirmed: '待交付',
  assigned: '待交付',
  received: '已收件',
  // in_delivery 為資料庫實際使用的狀態，in_transit 為相容舊值
  in_delivery: '運送中',
  in_transit: '運送中',
  delivered: '已送達',
  completed: '已完成',
  cancelled: '已取消',
  overdue: '逾期',
}

/** 給客人看的訂單狀態；首頁、訂單列表、訂單詳情一律用這裡的文字，避免同一張單各頁說法不同 */
export function getOrderStatusLabel(order: OrderStatusInfo) {
  if (isAwaitingPayment(order))
    return '待付款'

  return ORDER_STATUS_LABEL[order.status] ?? '未知'
}
