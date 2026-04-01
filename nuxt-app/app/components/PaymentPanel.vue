<script setup lang="ts">
import type { InvoiceData, PaymentMethod } from '~~/types/kiosk'
import { formatCurrency } from '~~/utils/mockData'

const props = defineProps<{
  invoice: InvoiceData
  modelValue: PaymentMethod | null
}>()

const emit = defineEmits<{
  'update:modelValue': [value: PaymentMethod | null]
}>()

const methods: Array<{ id: PaymentMethod, label: string, description: string }> = [
  { id: 'card', label: 'Card', description: 'Tap, insert, or swipe payment card' },
  { id: 'cash', label: 'Cash', description: 'Accept cash at a staffed follow-up drawer' },
  { id: 'mobile', label: 'Mobile payment', description: 'Apple Pay, Google Pay, or wallet app' },
]
</script>

<template>
  <div class="grid gap-4 xl:grid-cols-[0.9fr_1.1fr] xl:gap-6">
    <aside class="kiosk-panel rounded-[32px] p-6 sm:p-8">
      <p class="text-sm uppercase tracking-[0.28em] text-slate-500">Amount due</p>
      <p class="mt-5 text-5xl font-semibold text-slate-900 sm:text-6xl">{{ formatCurrency(invoice.total) }}</p>
      <p class="mt-5 text-lg text-slate-600">Choose a payment method to simulate terminal processing.</p>

      <div class="mt-8 rounded-3xl bg-blue-50 p-5 ring-1 ring-blue-100">
        <div class="flex items-center justify-between text-slate-600">
          <span>Invoice</span>
          <span class="font-semibold text-slate-900">{{ invoice.invoiceNumber }}</span>
        </div>
        <div class="mt-4 flex items-center justify-between text-slate-600">
          <span>Items</span>
          <span class="font-semibold text-slate-900">{{ invoice.items.length }}</span>
        </div>
      </div>
    </aside>

    <section class="kiosk-panel rounded-[32px] p-6 sm:p-8">
      <p class="text-sm uppercase tracking-[0.28em] text-slate-500">Payment method</p>
      <div class="mt-6 grid gap-4">
        <button
          v-for="method in methods"
          :key="method.id"
          type="button"
          class="rounded-3xl border px-5 py-5 text-left transition focus:outline-none focus:ring-4 focus:ring-blue-100 sm:px-6 sm:py-6"
          :class="props.modelValue === method.id ? 'border-blue-300 bg-blue-50' : 'border-blue-100 bg-white hover:border-blue-200 hover:bg-slate-50'"
          @click="emit('update:modelValue', method.id)"
        >
          <p class="text-xl font-semibold text-slate-900 sm:text-2xl">{{ method.label }}</p>
          <p class="mt-2 text-base text-slate-600">{{ method.description }}</p>
        </button>
      </div>

      <div class="mt-8 rounded-3xl bg-slate-900 p-6">
        <p class="text-xl font-semibold text-white">Next step</p>
        <p class="mt-2 text-base text-slate-200">
          Select a method, then continue to open the matching dummy payment screen.
        </p>
      </div>
    </section>
  </div>
</template>
