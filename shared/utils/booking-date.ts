/**
 * 可以預約哪些日期，前端顯示與後端把關共用。日期一律是 YYYY-MM-DD，直接比字串就是比先後。
 */

const DAY_MS = 24 * 60 * 60 * 1000
const TAIPEI_OFFSET_MS = 8 * 60 * 60 * 1000

interface BookingDates {
  bookingDate: string
  /** 單程沒有回程日期 */
  returnDate?: string
  /** Trip、Klook 等平台訂單 */
  isPlatformOrder: boolean
}

/** 台灣時間的日期，不受伺服器或手機時區影響 */
function taipeiDateOf(time: number) {
  return new Date(time + TAIPEI_OFFSET_MS).toISOString().slice(0, 10)
}

/**
 * 最早可以選的寄件日期。
 *
 * 直接預約不接受當天。平台訂單在平台上就已經訂好日期，
 * 客人常在出發當天才來登錄，因此仍可選當天。
 */
export function earliestBookingDateOf(isPlatformOrder: boolean, now = Date.now()) {
  return taipeiDateOf(isPlatformOrder ? now : now + DAY_MS)
}

/** 日期不能預約的原因（給客人看的文字）；可以預約時為 null */
export function bookingDateErrorOf(dates: BookingDates, now = Date.now()) {
  if (dates.bookingDate < earliestBookingDateOf(dates.isPlatformOrder, now))
    return dates.isPlatformOrder ? '寄件日期不能早於今天' : '無法預約當天，最早可選明天'
  if (dates.returnDate && dates.returnDate < dates.bookingDate)
    return '回程日期不能早於去程日期'

  return null
}
