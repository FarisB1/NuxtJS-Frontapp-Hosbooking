<script setup lang="ts">
import type { CustomerDetails, InvoiceData } from '~~/types/kiosk'
import { formatCurrency, formatDateTime } from '~~/utils/mockData'

defineProps<{
  customer: CustomerDetails
  invoice: InvoiceData
  flowLabel: string
}>()
</script>

<template>
  <section class="grid gap-4 xl:grid-cols-[1.2fr_0.8fr] xl:gap-6">
    <div class="kiosk-panel rounded-[32px] p-6 sm:p-8">
      <div class="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p class="text-sm uppercase tracking-[0.3em] text-slate-500">Invoice preview</p>
          <h2 class="mt-2 text-3xl font-semibold text-slate-900">{{ invoice.invoiceNumber }}</h2>
          <p class="mt-2 text-lg text-slate-600">{{ flowLabel }}</p>
        </div>
        <div class="rounded-2xl bg-blue-50 px-5 py-4 text-left ring-1 ring-blue-100">
          <p class="text-sm text-slate-500">Issued</p>
          <p class="mt-1 text-lg font-semibold text-slate-900">{{ formatDateTime(invoice.issueDate) }}</p>
        </div>
      </div>

      <div class="mt-8 overflow-hidden rounded-3xl border border-blue-100">
        <div class="hidden grid-cols-[1.6fr_0.4fr_0.5fr_0.5fr] bg-blue-50 px-5 py-4 text-sm uppercase tracking-[0.22em] text-slate-500 md:grid">
          <span>Item</span>
          <span>Qty</span>
          <span>Price</span>
          <span>Total</span>
        </div>
        <div
          v-for="item in invoice.items"
          :key="item.id"
          class="border-t border-blue-100 px-5 py-5 first:border-t-0 md:grid md:grid-cols-[1.6fr_0.4fr_0.5fr_0.5fr]"
        >
          <div>
            <p class="text-lg font-semibold text-slate-900">{{ item.name }}</p>
            <p class="mt-1 text-sm text-slate-500">{{ item.description }}</p>
          </div>
          <div class="mt-4 grid gap-3 text-base text-slate-600 md:mt-0 md:block md:text-lg">
            <p class="md:hidden"><span class="font-semibold text-slate-900">Qty:</span> {{ item.quantity }}</p>
            <p class="md:hidden"><span class="font-semibold text-slate-900">Price:</span> {{ formatCurrency(item.unitPrice) }}</p>
            <p class="md:hidden"><span class="font-semibold text-slate-900">Total:</span> {{ formatCurrency(item.quantity * item.unitPrice) }}</p>
            <p class="hidden md:block">{{ item.quantity }}</p>
          </div>
          <p class="hidden text-lg text-slate-600 md:block">{{ formatCurrency(item.unitPrice) }}</p>
          <p class="hidden text-lg font-semibold text-slate-900 md:block">{{ formatCurrency(item.quantity * item.unitPrice) }}</p>
        </div>
      </div>
    </div>

    <aside class="space-y-6">
      <div class="kiosk-panel-soft rounded-[30px] p-6 sm:p-7">
        <p class="text-sm uppercase tracking-[0.28em] text-slate-500">Customer</p>
        <p class="mt-4 text-2xl font-semibold text-slate-900">{{ customer.firstName }} {{ customer.lastName }}</p>
        <div class="mt-4 space-y-3 text-lg text-slate-600">
          <p>{{ customer.email }}</p>
          <p>{{ customer.phone }}</p>
          <p v-if="customer.roomType">Room: {{ customer.roomType }}</p>
          <p v-if="customer.guestCount">Guests: {{ customer.guestCount }}</p>
          <p v-if="customer.specialRequests">Request: {{ customer.specialRequests }}</p>
          <p v-if="customer.address || customer.city">{{ customer.address }}<span v-if="customer.address && customer.city">, </span>{{ customer.city }}</p>
          <p v-if="customer.postalCode || customer.country">{{ customer.postalCode }}<span v-if="customer.postalCode && customer.country">, </span>{{ customer.country }}</p>
        </div>
      </div>

      <div class="kiosk-panel-soft rounded-[30px] p-6 sm:p-7">
        <p class="text-sm uppercase tracking-[0.28em] text-slate-500">Totals</p>
        <div class="mt-5 space-y-4 text-lg">
          <div class="flex items-center justify-between text-slate-600">
            <span>Subtotal</span>
            <span>{{ formatCurrency(invoice.subtotal) }}</span>
          </div>
          <div class="flex items-center justify-between text-slate-600">
            <span>Tax</span>
            <span>{{ formatCurrency(invoice.tax) }}</span>
          </div>
          <div class="flex items-center justify-between border-t border-blue-100 pt-4 text-3xl font-semibold text-slate-900">
            <span>Total</span>
            <span>{{ formatCurrency(invoice.total) }}</span>
          </div>
        </div>
      </div>
    </aside>
  </section>
</template>
