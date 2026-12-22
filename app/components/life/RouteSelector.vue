<script lang="ts" setup>
const bookingFormStore = useBookingFormStore()
const locationsStore = useLocationsStore()

const { locations } = storeToRefs(locationsStore)

// 可選地點（排除已選的另一端）
const pickupOptions = computed(() =>
  locations.value.filter(loc => loc.id !== bookingFormStore.deliveryLocation?.id),
)
const deliveryOptions = computed(() =>
  locations.value.filter(loc => loc.id !== bookingFormStore.pickupLocation?.id),
)

function swapLocations() {
  const tmp = bookingFormStore.pickupLocation
  bookingFormStore.pickupLocation = bookingFormStore.deliveryLocation
  bookingFormStore.deliveryLocation = tmp
}
</script>

<template>
  <div
    class="
      rounded-sm bg-white p-4 shadow-[0px_4px_32px_0px_rgba(32,78,184,0.08)]
    "
  >
    <div class="mb-4 flex items-center gap-2">
      <div
        class="w-1 self-stretch rounded-xs"
        style="background: linear-gradient(101deg, #4090E8 16%, #306CF7 62%);"
      ></div>
      <span class="text-base font-bold text-neutral-900">設定路線</span>
    </div>

    <!-- 寄件地點 -->
    <LifeLocationPicker
      v-model="bookingFormStore.pickupLocation"
      class="mb-4"
      label="寄件地點"
      placeholder="你行李來（小琉球碼頭門市）"
      :options="pickupOptions"
    />

    <!-- 交換按鈕 -->
    <div class="mb-4 flex justify-center">
      <button
        class="flex size-6 items-center justify-center"
        @click="swapLocations"
      >
        <Icon
          :name="bookingFormStore.serviceType === 'round_trip' ? 'lucide:arrow-down-up' : 'lucide:arrow-down'"
          class="text-2xl text-neutral-600"
        />
      </button>
    </div>

    <!-- 送達地點 -->
    <div class="flex flex-col gap-1">
      <LifeLocationPicker
        v-model="bookingFormStore.deliveryLocation"
        label="送達地點"
        placeholder="僅限小琉球島內民宿"
        :options="deliveryOptions"
      />
      <p class="px-1 text-xs text-info-300">
        建議使用 Google Map 上的全銜
      </p>
    </div>
  </div>
</template>
