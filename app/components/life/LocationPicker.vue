<script lang="ts" setup>
import type { Location } from '~/types/booking'

const props = defineProps<{
  label: string
  placeholder: string
  options: Location[]
}>()

const selected = defineModel<Location | null>({ required: true })

const locationsStore = useLocationsStore()
const { isLoading, error } = storeToRefs(locationsStore)

const isOpen = ref(false)
const keyword = ref('')
const triggerRef = ref<HTMLButtonElement | null>(null)

const results = computed(() => searchLocations(props.options, keyword.value))

function open() {
  keyword.value = ''
  isOpen.value = true
}

function close() {
  isOpen.value = false
  triggerRef.value?.focus()
}

function select(location: Location) {
  selected.value = location
  close()
}

onKeyStroke('Escape', () => {
  if (isOpen.value)
    close()
})
</script>

<template>
  <div class="flex flex-col gap-1">
    <span class="text-sm font-medium text-neutral-600">{{ label }}</span>
    <button
      ref="triggerRef"
      type="button"
      aria-haspopup="dialog"
      :aria-label="`${label}：${selected?.name ?? '未選擇'}`"
      class="
        flex w-full items-center gap-2 rounded-[6px] border border-neutral-200
        bg-white px-3 py-2 text-left text-base
        focus:ring-1 focus:ring-primary-300 focus:outline-none
      "
      @click="open"
    >
      <span
        class="min-w-0 flex-1 truncate"
        :class="selected ? 'text-neutral-900' : 'text-neutral-500'"
      >
        {{ selected?.name ?? placeholder }}
      </span>
      <Icon
        name="lucide:chevron-down"
        class="shrink-0 text-neutral-500"
      />
    </button>

    <!-- 搜尋框固定在上方，手機鍵盤彈出時才不會被蓋住 -->
    <Teleport to="body">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-50 flex flex-col bg-neutral-900/50 pt-10"
        @click.self="close"
      >
        <div
          role="dialog"
          aria-modal="true"
          :aria-label="`選擇${label}`"
          class="flex min-h-0 flex-1 flex-col rounded-t-lg bg-white"
        >
          <div class="flex shrink-0 items-center justify-between px-4 pt-3">
            <h3 class="text-lg font-bold text-neutral-900">
              選擇{{ label }}
            </h3>
            <button
              type="button"
              aria-label="關閉"
              class="flex items-center justify-center p-2"
              @click="close"
            >
              <Icon
                name="lucide:x"
                class="text-2xl text-neutral-900"
              />
            </button>
          </div>

          <div class="shrink-0 border-b border-neutral-200 px-4 pt-2 pb-3">
            <div class="relative">
              <Icon
                name="lucide:search"
                class="
                  pointer-events-none absolute top-1/2 left-3 -translate-y-1/2
                  text-neutral-500
                "
              />
              <input
                v-model="keyword"
                type="search"
                enterkeyhint="search"
                autocomplete="off"
                placeholder="輸入名稱或地址"
                :aria-label="`搜尋${label}`"
                class="
                  w-full rounded-[6px] border border-neutral-200 bg-white py-2
                  pr-3 pl-9 text-base text-neutral-900
                  placeholder:text-neutral-500
                  focus:ring-1 focus:ring-primary-300 focus:outline-none
                "
              >
            </div>
          </div>

          <p
            v-if="isLoading || error || results.length === 0"
            class="px-4 py-8 text-center text-base text-neutral-600"
          >
            <template v-if="isLoading">
              載入中...
            </template>
            <template v-else-if="error">
              無法載入地點，請稍後再試
            </template>
            <template v-else>
              找不到符合的地點，請換個關鍵字，或聯繫客服
            </template>
          </p>
          <ul
            v-else
            class="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-8"
          >
            <li
              v-for="location in results"
              :key="location.id"
            >
              <button
                type="button"
                class="
                  flex w-full items-center gap-2 border-b border-neutral-100
                  px-4 py-3 text-left
                "
                :aria-current="location.id === selected?.id"
                @click="select(location)"
              >
                <span class="flex min-w-0 flex-1 flex-col">
                  <span class="text-base text-neutral-900">{{ location.name }}</span>
                  <span
                    v-if="location.address && location.address !== location.name"
                    class="text-sm text-neutral-600"
                  >{{ location.address }}</span>
                </span>
                <Icon
                  v-if="location.id === selected?.id"
                  name="lucide:check"
                  class="shrink-0 text-xl text-primary-300"
                />
              </button>
            </li>
          </ul>
        </div>
      </div>
    </Teleport>
  </div>
</template>
