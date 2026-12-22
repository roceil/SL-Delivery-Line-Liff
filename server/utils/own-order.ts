import type { H3Event } from 'h3'

/** 判斷歸屬所需的最少欄位；其餘欄位由呼叫端以型別參數補上 */
interface OrderOwnership {
  /** 後台的 users.id；後台人員代建的訂單可能沒有 */
  userId?: number | null
}

/**
 * 找不到與「不是你的訂單」共用同一個回應。
 *
 * 訂單編號是流水號（LQP + 日期 + 序號），很容易猜；若兩者回應不同，
 * 就能靠它試出哪些編號真的存在。
 */
function orderNotFound() {
  return createError({ statusCode: 404, message: '找不到此訂單' })
}

/** 後台的 users.id；沒下過單的人在後台沒有資料，回傳 null */
async function fetchBackstationUserId(lineUserId: string): Promise<number | null> {
  try {
    const user = await backstationFetch<{ userId: number }>(`/api/users/${encodeURIComponent(lineUserId)}`)
    return user.userId
  }
  catch (error) {
    if ((error as { statusCode?: number }).statusCode === 404)
      return null

    throw toBackstationError(error, '無法確認訂單歸屬')
  }
}

/**
 * 取得訂單，並確認是目前登入者自己的。
 *
 * 只驗證「有登入」並不夠：任何 LINE 使用者都能登入，再換個訂單編號就能
 * 讀到別人的姓名電話，或取消別人的訂單。凡是由客人指定訂單編號的 API，
 * 都必須經過這裡，不可直接用 backstationFetch 轉發。
 */
export async function requireOwnOrder<T extends object>(
  event: H3Event,
  orderId: unknown,
): Promise<T & OrderOwnership> {
  const lineUserId = await requireLineUserId(event)

  // orderId 會組進後台網址，限制字元以避免夾帶 ../ 之類的內容打到其他端點
  if (typeof orderId !== 'string' || !/^[\w-]+$/.test(orderId))
    throw orderNotFound()

  const [order, userId] = await Promise.all([
    backstationFetch<T & OrderOwnership>(`/api/orders/${orderId}`).catch((error) => {
      throw toBackstationError(error, '無法取得訂單')
    }),
    fetchBackstationUserId(lineUserId),
  ])

  // 兩邊都是 null 不代表相符，必須先排除
  if (userId == null || order.userId !== userId)
    throw orderNotFound()

  return order
}
