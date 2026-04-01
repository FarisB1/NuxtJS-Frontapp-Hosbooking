<script setup lang="ts">
const props = defineProps<{
  steps: string[]
  currentIndex: number
}>()

const clampedIndex = computed(() => {
  if (!props.steps.length) return 0
  return Math.min(Math.max(props.currentIndex, 0), props.steps.length - 1)
})

const progressWidth = computed(() => {
  if (props.steps.length <= 1) return '100%'
  return `${((clampedIndex.value + 1) / props.steps.length) * 100}%`
})
</script>

<template>
  <div class="rounded-[22px] bg-white/88 px-3 py-3 ring-1 ring-slate-200 shadow-[0_16px_32px_rgba(24,36,54,0.08)] backdrop-blur sm:px-4">
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0 pr-1">
        <p class="text-xs font-semibold uppercase tracking-[0.22em] text-slate-900 sm:text-sm">HOSBooking</p>
        <p class="mt-1 text-[10px] uppercase tracking-[0.22em] text-slate-400 sm:text-[11px]">Guest journey</p>
        <p class="mt-2 text-sm font-semibold text-slate-800 sm:hidden">
          {{ steps[clampedIndex] || 'Current step' }}
        </p>
      </div>
      <div class="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-800 ring-1 ring-emerald-100">
        Step {{ clampedIndex + 1 }} / {{ steps.length }}
      </div>
    </div>

    <div class="mt-3 h-2 rounded-full bg-slate-100 sm:hidden">
      <div class="h-full rounded-full bg-[linear-gradient(135deg,#1f6b5c,#184f46)] transition-all duration-200" :style="{ width: progressWidth }" />
    </div>

    <div class="mt-3 hidden min-w-0 items-center gap-1.5 overflow-x-auto py-0.5 kiosk-scrollbar sm:flex">
      <template
        v-for="(step, index) in steps"
        :key="step"
      >
        <div
          class="shrink-0 rounded-full border px-3 py-1.5 text-left transition sm:px-3.5"
          :class="index <= currentIndex ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-slate-200 bg-slate-50 text-slate-500'"
        >
          <p class="text-[9px] uppercase tracking-[0.22em] opacity-70">Step {{ index + 1 }}</p>
          <p class="mt-0.5 whitespace-nowrap text-xs font-semibold sm:text-sm">{{ step }}</p>
        </div>
        <span
          v-if="index < steps.length - 1"
          class="shrink-0 text-xs font-semibold"
          :class="index < currentIndex ? 'text-emerald-700' : 'text-slate-300'"
          aria-hidden="true"
        >
          →
        </span>
      </template>
    </div>
  </div>
</template>
