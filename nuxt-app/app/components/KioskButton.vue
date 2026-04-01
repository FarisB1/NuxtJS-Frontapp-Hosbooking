<script setup lang="ts">
const props = withDefaults(defineProps<{
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'md' | 'lg'
  disabled?: boolean
  type?: 'button' | 'submit'
  block?: boolean
}>(), {
  variant: 'primary',
  size: 'lg',
  disabled: false,
  type: 'button',
  block: false,
})

defineEmits<{
  click: [event: MouseEvent]
}>()

const variantClasses = computed(() => ({
  primary: 'bg-[linear-gradient(135deg,#1f6b5c,#184f46)] text-white shadow-[0_18px_40px_rgba(31,107,92,0.28)] hover:brightness-105',
  secondary: 'bg-slate-900 text-white shadow-[0_16px_34px_rgba(15,23,42,0.18)] hover:bg-slate-800',
  ghost: 'bg-white/85 text-slate-700 ring-1 ring-slate-200 hover:bg-emerald-50 hover:text-emerald-900',
  danger: 'bg-rose-600 text-white hover:bg-rose-700',
}[props.variant]))

const sizeClasses = computed(() => (
  props.size === 'lg'
    ? 'min-h-[3.5rem] px-5 text-base sm:min-h-[3.75rem] sm:px-7 sm:text-lg'
    : 'min-h-12 px-4 text-sm sm:px-5 sm:text-base'
))
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    class="inline-flex items-center justify-center rounded-[20px] font-semibold transition duration-200 focus:outline-none focus:ring-4 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
    :class="[variantClasses, sizeClasses, block ? 'w-full' : '']"
    @click="$emit('click', $event)"
  >
    <slot />
  </button>
</template>
