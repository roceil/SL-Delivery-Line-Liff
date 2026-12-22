<script lang="ts" setup>
import { CONTACT } from '~/constants/contact'
import { FAQ_CATEGORIES } from '~/constants/faq'

definePageMeta({
  layout: 'life-detail',
  title: '常見問題',
})

const { goBack } = useGoBack()

const openItemId = ref<string>('booking')

function toggleItem(id: string) {
  if (openItemId.value === id) {
    openItemId.value = ''
    return
  }
  openItemId.value = id
}
</script>

<template>
  <div class="flex flex-col gap-6 px-4 py-6">
    <!-- 頁面標題 -->
    <div class="flex items-center gap-2">
      <button
        type="button"
        aria-label="返回上一頁"
        class="-ml-2 flex size-10 items-center justify-center"
        @click="goBack"
      >
        <Icon
          name="lucide:chevron-left"
          class="text-2xl text-neutral-900"
        />
      </button>
      <Icon
        name="lucide:circle-help"
        class="size-5 text-neutral-900"
      />
      <h1 class="text-xl font-bold tracking-[1px] text-neutral-900">
        常見問題
      </h1>
    </div>

    <!-- FAQ 手風琴 -->
    <div
      class="
        overflow-hidden rounded-xl bg-white
        shadow-[0px_4px_32px_0px_rgba(32,78,184,0.08)]
      "
    >
      <div
        v-for="(item, index) in FAQ_CATEGORIES"
        :key="item.id"
        class="border-b border-neutral-200 last:border-b-0"
      >
        <!-- 問題行 -->
        <button
          class="
            flex w-full items-center justify-between px-4 py-3 text-left
            transition-colors
          "
          :class="openItemId === item.id ? 'bg-primary-300' : 'bg-white'"
          @click="toggleItem(item.id)"
        >
          <span
            class="text-base font-medium tracking-wide"
            :class="openItemId === item.id ? 'text-white' : 'text-neutral-900'"
          >
            {{ item.question }}
          </span>
          <Icon
            :name="openItemId === item.id ? 'lucide:chevron-up' : 'lucide:chevron-down'"
            class="size-5 shrink-0"
            :class="openItemId === item.id ? 'text-white' : 'text-neutral-500'"
          />
        </button>

        <!-- 答案內容 -->
        <div
          v-if="openItemId === item.id"
          class="border-t border-neutral-200 px-4 py-3"
        >
          <ul class="list-disc space-y-2 pl-5">
            <li
              v-for="point in item.answer"
              :key="point.title"
              class="text-base"
            >
              <p class="leading-[1.2] font-bold text-neutral-900">
                {{ point.title }}
              </p>
              <p class="mt-1 leading-[1.5] text-neutral-600">
                {{ point.content }}
              </p>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 底部說明 -->
    <p class="px-2 text-sm leading-[1.5] text-neutral-600">
      若您需要更進一步的協助，請洽詢服務專線
      <a
        :href="CONTACT.phoneHref"
        class="font-medium text-primary-300"
      >{{ CONTACT.phone }}</a>
    </p>
  </div>
</template>
