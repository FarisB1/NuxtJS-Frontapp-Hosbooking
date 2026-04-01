<script setup lang="ts">
defineProps<{
  title: string
  description: string
  icon: string
  eyebrow?: string
}>()
</script>

<template>
  <button
    class="group relative flex h-full w-full flex-col overflow-hidden rounded-[26px] bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(246,248,243,0.96))] p-4 text-left shadow-[0_24px_60px_rgba(24,36,54,0.08)] ring-1 ring-slate-200 transition duration-200 hover:-translate-y-1 hover:ring-emerald-300 focus:outline-none focus:ring-4 focus:ring-emerald-100 sm:rounded-[30px] sm:p-6"
  >
    <span class="absolute right-0 top-0 h-28 w-28 rounded-full bg-emerald-100/50 blur-2xl transition duration-200 group-hover:bg-amber-100/60" />
    <span class="relative mb-4 inline-flex h-12 w-12 items-center justify-center rounded-[18px] bg-emerald-50 text-2xl ring-1 ring-emerald-100 sm:mb-6 sm:h-14 sm:w-14 sm:text-3xl">
      {{ icon }}
    </span>
    <span v-if="eyebrow" class="relative text-[11px] font-semibold uppercase tracking-[0.24em] text-emerald-800">{{ eyebrow }}</span>
    <span class="relative mt-2 text-lg font-semibold leading-7 text-slate-900 sm:text-xl">{{ title }}</span>
    <span class="relative mt-2 text-sm leading-6 text-slate-600 sm:text-base">{{ description }}</span>
    <span class="relative mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 sm:mt-6">
      Continue
      <span aria-hidden="true" class="transition duration-200 group-hover:translate-x-1">→</span>
    </span>
  </button>
</template>
