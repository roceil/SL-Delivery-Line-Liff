interface BackstationPlan {
  id: number
  name: string
  price: number
  isRoundTrip: boolean
  enableStatus: string
  /** 販售管道：null 一般、'website' 官網、'line' LINE */
  channel?: string | null
}

/** LINE 專用的運送方案（後台「價格管理」販售管道選 LINE 的），只回啟用中的 */
export default defineEventHandler(async () => {
  try {
    const plans = await backstationFetch<BackstationPlan[]>('/api/billing/pricing/delivery', {
      query: { channel: 'line' },
    })

    return plans
      // 舊版後台不認得 channel=line，會回傳全部方案（含官網價、Klook 補單用的），這裡必須自己再過濾一次
      .filter(plan => plan.channel === 'line' && plan.enableStatus === 'active')
      .map(plan => ({
        id: plan.id,
        name: plan.name,
        price: plan.price,
        isRoundTrip: plan.isRoundTrip,
      }))
  }
  catch (error) {
    console.error('[service-plans] 讀取方案失敗', (error as { statusCode?: number }).statusCode)
    throw toBackstationError(error, '無法載入服務方案')
  }
})
