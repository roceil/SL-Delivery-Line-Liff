<script lang="ts" setup>
import type { BookingOrder } from '~/types/booking'

definePageMeta({
  layout: 'life',
  title: '訂單詳情',
})

const route = useRoute()
const bookingStore = useBookingStore()
const { isLoading } = storeToRefs(bookingStore)

const orderId = route.params.id as string
const order = ref<BookingOrder | null>(null)

const showCancelConfirm = ref(false)
const isCancelling = ref(false)
const cancelError = ref('')

onMounted(async () => {
  order.value = await bookingStore.fetchOrderById(orderId)
})

async function cancelOrder() {
  if (!order.value)
    return

  try {
    isCancelling.value = true
    cancelError.value = ''
    await bookingStore.cancelOrder(order.value.id)
    showCancelConfirm.value = false
    order.value = await bookingStore.fetchOrderById(orderId)
  }
  catch (err) {
    // 後端已寫好給客人看的原因；ofetch 的 message 含網址與狀態碼，不可直接顯示
    cancelError.value = (err as { data?: { message?: string } }).data?.message || '取消訂單失敗，請稍後再試'
  }
  finally {
    isCancelling.value = false
  }
}

const { isPaying, payError, checkout } = useNewebpayCheckout()

const canPay = computed(() => order.value != null && isAwaitingPayment(order.value))

async function payOrder() {
  if (!order.value)
    return

  await checkout({
    orderId: order.value.id,
    itemDesc: `行李寄送x${order.value.luggageCount}件`,
  })
}

const statusLabel = computed(() => order.value ? getOrderStatusLabel(order.value) : '')

const statusSubLabel = computed(() => {
  if (canPay.value)
    return '請完成付款'

  const config: Record<string, string> = {
    pending: '請稍候',
    confirmed: '請依時將行李送至門市',
    assigned: '請依時將行李送至門市',
    received: '配送中',
    in_delivery: '配送中',
    in_transit: '配送中',
    delivered: '感謝您的使用',
    completed: '感謝您的使用',
    cancelled: '此訂單已取消',
    overdue: '請聯繫客服',
  }
  return config[order.value?.status ?? ''] ?? ''
})

const isCancelled = computed(() =>
  order.value?.status === 'cancelled',
)

const cancelBlockedReason = computed(() => {
  if (!order.value)
    return null

  return cancelBlockedReasonOf({
    status: order.value.status,
    category: order.value.category,
    deliveryDate: order.value.bookingDate,
  })
})

const canCancel = computed(() => order.value != null && !cancelBlockedReason.value)

/** 行李交出去之前客人才會想取消，之後不必再說明為什麼沒有取消鈕 */
const cancelHint = computed(() =>
  ['pending', 'confirmed', 'assigned'].includes(order.value?.status ?? '')
    ? cancelBlockedReason.value
    : null,
)
</script>

<template>
  <!-- 載入中 -->
  <div
    v-if="isLoading"
    class="flex items-center justify-center py-12 text-neutral-600"
  >
    載入中...
  </div>

  <!-- 找不到訂單 -->
  <div
    v-else-if="!order"
    class="flex flex-col items-center justify-center gap-3 p-8 text-center"
  >
    <p class="text-base text-neutral-600">
      找不到此訂單
    </p>
    <NuxtLink
      to="/life/my-bookings"
      class="
        rounded-sm bg-primary-300 px-4 py-2 text-base font-medium text-white
      "
    >
      返回訂單列表
    </NuxtLink>
  </div>

  <template v-else>
    <!-- 全螢幕容器（蓋過底部導覽列） -->
    <div class="fixed inset-0 z-20 flex flex-col overflow-hidden bg-neutral-100">
      <!-- 標題列：底部導覽列被蓋住，這裡是回列表的唯一入口 -->
      <header
        class="
          flex shrink-0 items-center border-b border-neutral-100 bg-white p-1
        "
      >
        <NuxtLink
          to="/life/my-bookings"
          aria-label="返回訂單列表"
          class="flex size-10 items-center justify-center"
        >
          <Icon
            name="lucide:chevron-left"
            class="text-2xl text-neutral-900"
          />
        </NuxtLink>
        <h1
          class="
            flex-1 text-center text-lg font-bold tracking-wide text-neutral-900
          "
        >
          訂單詳情
        </h1>
        <!-- 與返回鍵等寬，讓標題置中 -->
        <div class="size-10"></div>
      </header>

      <!-- 可捲動的訂單內容 -->
      <div class="flex-1 overflow-y-auto">
        <div class="flex flex-col gap-1 bg-neutral-100">
          <!-- 訂單狀態與路線 -->
          <div class="flex flex-col gap-4 bg-white p-5">
            <div
              class="flex items-center gap-2 rounded-sm px-4 py-3"
              :class="isCancelled ? 'bg-neutral-100' : 'bg-primary-100'"
            >
              <div
                class="size-1.5 rounded-rounded"
                :class="isCancelled ? 'bg-neutral-400' : 'bg-primary-300'"
              ></div>
              <span class="flex-1 text-base font-bold text-neutral-900">{{ statusLabel }}</span>
              <span class="text-sm text-neutral-600">{{ statusSubLabel }}</span>
            </div>

            <div class="flex items-center gap-2">
              <span class="text-xl font-bold text-neutral-900">
                {{ order.pickupLocation.name }}
              </span>
              <Icon
                name="lucide:move-horizontal"
                class="shrink-0 text-base text-neutral-600"
              />
              <span class="flex-1 truncate text-xl font-bold text-neutral-900">
                {{ order.deliveryLocation.name }}
              </span>
            </div>
          </div>

          <LifeOrderProgressSteps
            :order="order"
            :is-cancelled="isCancelled"
          />

          <LifeOrderInfoCard :order="order" />

          <LifeOrderCheckoutSummary :order="order" />

          <LifeOrderRecipientCard :order="order" />
        </div>
      </div>

      <!-- 底部按鈕列（永遠固定在畫面最底部） -->
      <div
        class="
          absolute inset-x-0 bottom-0 z-30 flex flex-col gap-2 rounded-t-lg
          border-t border-white/50 px-5 py-3 pb-[43px]
        "
        style="background: linear-gradient(9deg, #fff 0%, rgba(255,255,255,0.5) 100%); backdrop-filter: blur(12px); box-shadow: 0 -4px 12px rgba(0,0,0,0.06);"
      >
        <p
          v-if="payError"
          role="alert"
          class="rounded-sm bg-danger-100 p-3 text-sm text-danger-300"
        >
          {{ payError }}
        </p>
        <p
          v-if="cancelHint"
          class="text-center text-sm text-neutral-600"
        >
          {{ cancelHint }}
        </p>
        <div class="flex gap-2">
          <button
            v-if="canCancel"
            type="button"
            :disabled="isPaying"
            class="
              flex-1 rounded-sm border border-neutral-200 py-3 text-base
              font-medium text-neutral-900
            "
            @click="showCancelConfirm = true"
          >
            取消訂單
          </button>
          <NuxtLink
            to="/life/profile/contact"
            class="
              flex-1 rounded-sm border border-neutral-200 py-3 text-center
              text-base font-medium text-neutral-900
            "
          >
            聯繫客服
          </NuxtLink>
          <button
            v-if="canPay"
            type="button"
            class="
              flex-1 rounded-sm bg-primary-300 py-3 text-base font-medium
              text-white
              disabled:opacity-50
            "
            :disabled="isPaying"
            @click="payOrder"
          >
            {{ isPaying ? '處理中...' : '重新付款' }}
          </button>
        </div>
      </div>
    </div>

    <LifeCancelOrderDialog
      :open="showCancelConfirm"
      :order="order"
      :is-cancelling="isCancelling"
      :error-message="cancelError"
      @close="showCancelConfirm = false"
      @confirm="cancelOrder"
    />
  </template>
</template>
