import type { KlookOrder, LinePlan, Location, PlatformType, TripOrder } from '~/types/booking'

export type ServiceType = 'round_trip' | 'one_way'
export type PaymentMethod = 'line_pay' | 'credit_card' | 'apple_pay'

export const useBookingFormStore = defineStore('booking-form', () => {
  // 平台訂單（從 QR 掃描取得）
  const platformType = ref<PlatformType | null>(null)
  const platformOrderId = ref<string | null>(null)
  const platformOrderIdentifier = ref<string | null>(null)
  const platformOrder = ref<TripOrder | KlookOrder | null>(null)

  // 表單欄位
  const plans = ref<LinePlan[]>([])
  const plansLoading = ref(false)
  const plansError = ref('')
  const selectedPlanId = ref<number | null>(null)
  const selectedPlan = computed(() => plans.value.find(plan => plan.id === selectedPlanId.value) ?? null)
  // 雙程或單程由方案決定；方案還沒載入時先當雙程（畫面預設會有回程日期）
  const serviceType = computed<ServiceType>(() => {
    if (selectedPlan.value && !selectedPlan.value.isRoundTrip)
      return 'one_way'
    return 'round_trip'
  })
  const luggageCount = ref(1)
  const pickupLocation = ref<Location | null>(null)
  const deliveryLocation = ref<Location | null>(null)
  const bookingDate = ref('')
  const returnDate = ref('')
  const isPlatformOrder = computed(() => platformOrderId.value !== null)
  const earliestBookingDate = computed(() => earliestBookingDateOf(isPlatformOrder.value))
  const recipientName = ref('')
  const recipientPhone = ref('')
  const notes = ref('')
  const agreeToTerms = ref(false)

  // 付款
  const paymentMethod = ref<PaymentMethod>('credit_card')

  // 建立完成的訂單
  const createdOrderId = ref<string | null>(null)
  const createdVoucherId = ref<string | null>(null)

  // 計算金額
  const unitPrice = computed(() => selectedPlan.value?.price ?? 0)
  const totalPrice = computed(() => unitPrice.value * luggageCount.value)

  /** 日期不能預約的原因，還沒選日期時為 null；頁面可能開著跨日，因此每次呼叫都重新判斷 */
  function getBookingDateError() {
    if (!bookingDate.value)
      return null

    return bookingDateErrorOf({
      bookingDate: bookingDate.value,
      returnDate: serviceType.value === 'round_trip' ? returnDate.value : undefined,
      isPlatformOrder: isPlatformOrder.value,
    })
  }

  /** 載入 LINE 方案；還沒選、或選的方案已經下架時，預設選第一個 */
  async function fetchPlans() {
    plansLoading.value = true
    plansError.value = ''
    try {
      plans.value = await $fetch<LinePlan[]>('/api/service-plans')
      if (!selectedPlan.value)
        selectedPlanId.value = plans.value[0]?.id ?? null
      if (plans.value.length === 0)
        plansError.value = '目前沒有可預約的方案，請聯繫客服'
    }
    catch {
      plans.value = []
      plansError.value = '無法載入服務方案，請稍後再試'
    }
    finally {
      plansLoading.value = false
    }
  }

  function setPlatformOrder(
    type: PlatformType,
    id: string,
    identifier: string,
    order: TripOrder | KlookOrder,
  ) {
    platformType.value = type
    platformOrderId.value = id
    platformOrderIdentifier.value = identifier
    platformOrder.value = order
  }

  function setCreatedOrder(orderId: string, voucherId?: string) {
    createdOrderId.value = orderId
    createdVoucherId.value = voucherId ?? null
  }

  function reset() {
    platformType.value = null
    platformOrderId.value = null
    platformOrderIdentifier.value = null
    platformOrder.value = null
    selectedPlanId.value = plans.value[0]?.id ?? null
    luggageCount.value = 1
    pickupLocation.value = null
    deliveryLocation.value = null
    bookingDate.value = ''
    returnDate.value = ''
    recipientName.value = ''
    recipientPhone.value = ''
    notes.value = ''
    agreeToTerms.value = false
    paymentMethod.value = 'credit_card'
    createdOrderId.value = null
    createdVoucherId.value = null
  }

  return {
    platformType,
    platformOrderId,
    platformOrderIdentifier,
    platformOrder,
    plans,
    plansLoading,
    plansError,
    selectedPlanId,
    selectedPlan,
    serviceType,
    luggageCount,
    pickupLocation,
    deliveryLocation,
    bookingDate,
    returnDate,
    earliestBookingDate,
    recipientName,
    recipientPhone,
    notes,
    agreeToTerms,
    paymentMethod,
    createdOrderId,
    createdVoucherId,
    unitPrice,
    totalPrice,
    getBookingDateError,
    fetchPlans,
    setPlatformOrder,
    setCreatedOrder,
    reset,
  }
})

if (import.meta.hot)
  import.meta.hot.accept(acceptHMRUpdate(useBookingFormStore, import.meta.hot))
