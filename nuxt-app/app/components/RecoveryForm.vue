<script setup lang="ts">
import type { RecoveryLookupInput } from '~~/types/kiosk'

defineProps<{
  errors: Partial<Record<keyof RecoveryLookupInput, string>>
}>()

const model = defineModel<RecoveryLookupInput>({ required: true })

const fields: Array<{ key: keyof RecoveryLookupInput, label: string, type?: string, placeholder: string }> = [
  { key: 'firstName', label: 'First name', placeholder: 'Enter first name' },
  { key: 'lastName', label: 'Last name', placeholder: 'Enter last name' },
  { key: 'email', label: 'Email', type: 'email', placeholder: 'guest@example.com' },
  { key: 'phone', label: 'Phone number', type: 'tel', placeholder: '+1 555 010 1234' },
  { key: 'bookingReference', label: 'Booking / reference number', placeholder: 'Optional reference number' },
]
</script>

<template>
  <div class="grid gap-4 sm:gap-5 md:grid-cols-2">
    <label
      v-for="field in fields"
      :key="field.key"
      class="block"
      :class="field.key === 'bookingReference' ? 'md:col-span-2' : ''"
    >
      <span class="mb-2 block text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
        {{ field.label }}
      </span>
      <input
        v-model="model[field.key]"
        :type="field.type || 'text'"
        :placeholder="field.placeholder"
        class="w-full rounded-2xl border border-blue-100 bg-white px-4 py-4 text-lg text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-100 sm:px-5"
      >
      <span v-if="errors[field.key]" class="mt-2 block text-sm text-rose-600">
        {{ errors[field.key] }}
      </span>
    </label>
  </div>
</template>
