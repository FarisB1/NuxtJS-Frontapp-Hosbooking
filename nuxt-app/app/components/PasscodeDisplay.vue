<script setup lang="ts">
import type { InvoiceData, PaymentMethod } from '~~/types/kiosk'
import { formatCurrency } from '~~/utils/mockData'

defineProps<{
  passcode: string
  invoice: InvoiceData
  paymentMethod: PaymentMethod | null
}>()
</script>

<template>
  <div class="grid gap-4 xl:grid-cols-[1.1fr_0.9fr] xl:gap-6">
    <section class="kiosk-panel rounded-[34px] p-6 sm:p-8">
      <p class="text-sm uppercase tracking-[0.32em] text-emerald-600">Access granted</p>
      <h2 class="mt-4 text-4xl font-semibold text-slate-900">Your passcode is ready</h2>
      <div class="mt-8 rounded-[30px] border border-emerald-200 bg-emerald-50 p-6 text-center sm:p-8">
        <p class="text-lg uppercase tracking-[0.3em] text-emerald-700">Passcode</p>
        <p class="mt-4 break-all text-5xl font-semibold tracking-[0.18em] text-slate-900 sm:text-7xl">{{ passcode }}</p>
      </div>
    </section>

    <aside class="space-y-6">
      <div class="kiosk-panel-soft rounded-[30px] p-6 sm:p-7">
        <p class="text-sm uppercase tracking-[0.28em] text-slate-500">Payment</p>
        <p class="mt-4 text-2xl font-semibold text-slate-900">
          {{ paymentMethod === 'waived' ? 'No payment required' : paymentMethod?.toUpperCase() }}
        </p>
        <p class="mt-3 text-lg text-slate-600">Total confirmed: {{ formatCurrency(invoice.total) }}</p>
      </div>

      <div class="kiosk-panel-soft rounded-[30px] p-6 sm:p-7">
        <p class="text-sm uppercase tracking-[0.28em] text-slate-500">Invoice summary</p>
        <p class="mt-4 text-xl font-semibold text-slate-900">{{ invoice.invoiceNumber }}</p>
        <div class="mt-4 space-y-2 text-base text-slate-600">
          <p v-for="item in invoice.items" :key="item.id">{{ item.name }}</p>
        </div>
      </div>
    </aside>
  </div>
</template>
