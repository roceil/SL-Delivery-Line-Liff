/**
 * 客人自行取消訂單的規則，前端顯示與後端把關共用。
 *
 * 必須與官網一致（SL-Delivery-Frontend 的 shared/utils/serviceSchedule.ts），
 * 兩邊任一邊調整時要一起改，否則同一張訂單在官網和 LINE 會有不同結果。
 */

/** 截止時間：使用日前一天的這個時間（台灣時間） */
export const CANCEL_BY = '17:00'

/** 改期、更換民宿須在使用日前一天的這個時間前聯繫客服（台灣時間） */
export const CHANGE_BY = '17:00'

/** 取消時扣除的金流手續費比例 */
export const CANCEL_FEE_RATE = 0.028

/** 手續費比例的寫法（2.8%），供文案使用 */
export const CANCEL_FEE_PERCENT = `${Number((CANCEL_FEE_RATE * 100).toFixed(2))}%`

/** 行李交出去之前才能自行取消，之後須聯繫客服 */
const SELF_CANCELLABLE_STATUSES = ['pending', 'confirmed']

/** 後台對 LINE、官網等直接預約訂單的分類；其餘（Trip、Klook、KKday）為平台訂單 */
const DIRECT_ORDER_CATEGORY = '散客'

const DAY_MS = 24 * 60 * 60 * 1000

interface CancellableOrder {
  status: string
  category?: string | null
  /** 使用日 YYYY-MM-DD */
  deliveryDate?: string | null
}

/** 平台訂單的退改依各平台規定，不能在這裡取消 */
export function isPlatformOrder(order: Pick<CancellableOrder, 'category'>) {
  return order.category !== DIRECT_ORDER_CATEGORY
}

/** 自行取消的截止時刻（毫秒）；日期一律以台灣時間解讀，不受伺服器或手機時區影響 */
export function cancelDeadlineOf(deliveryDate: string) {
  return Date.parse(`${deliveryDate}T${CANCEL_BY}:00+08:00`) - DAY_MS
}

/** 不能自行取消的原因（給客人看的文字）；可以取消時為 null */
export function cancelBlockedReasonOf(order: CancellableOrder, now = Date.now()) {
  if (isPlatformOrder(order))
    return '此訂單的退改依原購買平台規定，請至原平台取消'
  if (order.status === 'assigned')
    return '訂單已排入運送行程，無法自行取消，請聯繫客服'
  if (!SELF_CANCELLABLE_STATUSES.includes(order.status) || !order.deliveryDate)
    return '此訂單目前無法自行取消，請聯繫客服'
  if (now >= cancelDeadlineOf(order.deliveryDate))
    return `已超過使用日前一天 ${CANCEL_BY}，無法自行取消，請聯繫客服`

  return null
}

/**
 * 扣除手續費後的退款金額。
 *
 * 藍新尚未請款的交易只能整筆取消，實際會全額退回（由後台處理），
 * 因此這是「最少會退多少」。
 */
export function refundAmountOf(totalAmount: number) {
  return Math.round(totalAmount * (1 - CANCEL_FEE_RATE))
}
