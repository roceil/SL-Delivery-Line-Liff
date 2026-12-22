<script lang="ts" setup>
import type { BookingOrder } from '~/types/booking'

const props = defineProps<{
  open: boolean
  order: BookingOrder
  isCancelling: boolean
  errorMessage: string
}>()

const emit = defineEmits<{
  close: []
  confirm: []
}>()

const refundText = computed(() => {
  if (props.order.paymentStatus !== 'paid')
    return '這筆訂單還沒付款，取消不會產生任何費用。'
  if (props.order.totalAmount == null)
    return `取消後將扣除 ${CANCEL_FEE_PERCENT} 金流手續費，餘額退回原付款方式。`

  return `取消後將退款 NT$ ${refundAmountOf(props.order.totalAmount)}（已扣除 ${CANCEL_FEE_PERCENT} 金流手續費），退回原付款方式。`
})
</script>

<template>
  <div
    v-if="open"
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    @click.self="emit('close')"
  >
    <div class="w-full max-w-sm rounded-sm bg-white p-6 shadow-down-200">
      <h3 class="mb-4 text-lg font-bold text-neutral-900">
        確認取消訂單
      </h3>
      <div class="mb-4 flex flex-col gap-1 text-base text-neutral-600">
        <p>確定要取消此訂單嗎？此操作無法復原。</p>
        <p>{{ refundText }}</p>
        <p>使用日前一天 {{ CANCEL_BY }} 後就不能自行取消。</p>
      </div>
      <div
        v-if="errorMessage"
        class="mb-4 rounded-sm bg-danger-100 p-3 text-sm text-danger-300"
      >
        {{ errorMessage }}
      </div>
      <div class="flex gap-3">
        <button
          type="button"
          class="
            flex-1 rounded-sm border border-neutral-200 py-2.5 text-base
            font-medium text-neutral-900
          "
          :disabled="isCancelling"
          @click="emit('close')"
        >
          不，返回
        </button>
        <button
          type="button"
          class="
            flex-1 rounded-sm bg-danger-300 py-2.5 text-base font-medium
            text-white
            disabled:opacity-50
          "
          :disabled="isCancelling"
          @click="emit('confirm')"
        >
          {{ isCancelling ? '處理中...' : '確定取消' }}
        </button>
      </div>
    </div>
  </div>
</template>
