<script lang="ts" setup>
import type { LinePlan } from '~/types/booking'

const bookingFormStore = useBookingFormStore()

const { plans, plansLoading, plansError, selectedPlanId } = storeToRefs(bookingFormStore)

function iconOf(plan: LinePlan) {
  if (plan.isRoundTrip)
    return 'lucide:arrow-left-right'
  return 'lucide:arrow-right'
}

function subtitleOf(plan: LinePlan) {
  if (plan.isRoundTrip)
    return '去程 + 回程'
  return '碼頭 → 民宿\n或民宿 → 碼頭'
}
</script>

<template>
  <div
    class="
      rounded-sm bg-white p-4 shadow-[0px_4px_32px_0px_rgba(32,78,184,0.08)]
    "
  >
    <div class="mb-5 flex items-center gap-2">
      <div
        class="w-1 self-stretch rounded-xs"
        style="background: linear-gradient(101deg, #4090E8 16%, #306CF7 62%);"
      ></div>
      <span class="text-base font-bold text-neutral-900">選擇服務方案</span>
    </div>
    <p
      v-if="plansLoading"
      class="text-sm text-neutral-600"
    >
      方案載入中…
    </p>
    <div
      v-else-if="plansError"
      class="flex items-center justify-between gap-3"
    >
      <p
        role="alert"
        class="text-sm text-danger-300"
      >
        {{ plansError }}
      </p>
      <button
        type="button"
        class="shrink-0 text-sm font-medium text-primary-300 underline"
        @click="bookingFormStore.fetchPlans()"
      >
        重新載入
      </button>
    </div>
    <div
      v-else
      class="grid grid-cols-2 gap-3"
    >
      <button
        v-for="plan in plans"
        :key="plan.id"
        class="
          relative flex flex-col gap-3 rounded-sm border p-4 text-left
          transition-colors
        "
        :class="selectedPlanId === plan.id
          ? 'border-[#4090e8]'
          : 'border-neutral-200'"
        @click="selectedPlanId = plan.id"
      >
        <!-- 推薦 badge -->
        <div
          v-if="plan.isRoundTrip"
          class="
            absolute top-2 right-3 flex items-center justify-center rounded-full
            bg-success-100 px-2 py-0.5
          "
        >
          <span
            class="text-[11px] font-medium whitespace-nowrap text-success-300"
          >推薦</span>
        </div>
        <!-- Icon -->
        <div
          class="flex size-8 items-center justify-center rounded-full p-2"
          :class="selectedPlanId === plan.id ? `bg-primary-200` : `
            bg-neutral-200
          `"
        >
          <Icon
            :name="iconOf(plan)"
            class="text-base"
            :class="selectedPlanId === plan.id ? `text-primary-300` : `
              text-neutral-600
            `"
          />
        </div>
        <!-- Labels -->
        <div class="flex flex-col gap-0.5">
          <span class="text-base font-bold text-neutral-900">{{ plan.name }}</span>
          <span
            class="
              min-h-[45.5px] text-sm leading-relaxed whitespace-pre-line
              text-neutral-600
            "
          >{{ subtitleOf(plan) }}</span>
        </div>
        <!-- Price -->
        <span
          class="text-sm font-bold"
          :class="selectedPlanId === plan.id ? `text-primary-300` : `
            text-neutral-900
          `"
        >
          NT$ {{ plan.price }} / 件
        </span>
      </button>
    </div>
  </div>
</template>
