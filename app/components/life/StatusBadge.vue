<script setup lang="ts">
import type { BookingOrder, BookingStatus } from '~/types/booking'

const props = defineProps<{
  order: BookingOrder
}>()

const RED = { bg: '#fef0f0', color: '#d74f4f' }
const BLUE = { bg: '#eaf5ff', color: '#3087db' }
const GREEN = { bg: '#e9f4ef', color: '#229464' }
const GRAY = { bg: '#f1f3f5', color: '#6c757d' }

const STATUS_STYLE: Record<BookingStatus, { bg: string, color: string }> = {
  pending: GRAY,
  confirmed: RED,
  assigned: RED,
  received: BLUE,
  in_delivery: BLUE,
  in_transit: BLUE,
  delivered: GREEN,
  completed: GREEN,
  cancelled: GRAY,
  overdue: RED,
}

const badgeStyle = computed(() => {
  if (isAwaitingPayment(props.order))
    return RED

  return STATUS_STYLE[props.order.status] ?? GRAY
})
</script>

<template>
  <span
    class="
      inline-block rounded-full px-2 py-0.5 text-[11px] font-medium
      tracking-wide
    "
    :style="{ backgroundColor: badgeStyle.bg, color: badgeStyle.color }"
  >
    {{ getOrderStatusLabel(order) }}
  </span>
</template>
