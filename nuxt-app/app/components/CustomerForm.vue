<script setup lang="ts">
import type { CustomerDetails, ReservationMethod } from '~~/types/kiosk'

defineProps<{
  reservationMethod: ReservationMethod | null
  errors: Partial<Record<keyof CustomerDetails, string>>
}>()

const model = defineModel<CustomerDetails>({ required: true })
</script>

<template>
  <div class="space-y-8">
    <section class="rounded-[28px] bg-slate-50/90 p-4 ring-1 ring-slate-200 sm:p-5">
      <div class="mb-5">
        <p class="kiosk-section-label text-slate-500">Personal details</p>
        <p class="mt-2 text-sm text-slate-600">Enter the main guest information exactly as it should appear on the invoice.</p>
      </div>

      <div class="grid gap-4 sm:gap-5 md:grid-cols-2">
        <label class="block">
          <span class="mb-2 block text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Title</span>
        <select
          v-model="model.title"
          class="kiosk-field"
        >
          <option value="">Select title</option>
          <option value="Mr">Mr</option>
          <option value="Mrs">Mrs</option>
          <option value="Ms">Ms</option>
          <option value="Company">Company</option>
        </select>
        </label>

        <label class="block">
          <span class="mb-2 block text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Company name</span>
        <input
          v-model="model.company"
          type="text"
          placeholder="Company name"
          class="kiosk-field"
        >
        </label>

        <label class="block">
          <span class="mb-2 block text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">First name</span>
        <input
          v-model="model.firstName"
          type="text"
          placeholder="Enter first name"
          class="kiosk-field"
        >
        <span v-if="errors.firstName" class="mt-2 block text-sm text-rose-600">{{ errors.firstName }}</span>
        </label>

        <label class="block">
          <span class="mb-2 block text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Last name</span>
        <input
          v-model="model.lastName"
          type="text"
          placeholder="Enter last name"
          class="kiosk-field"
        >
        <span v-if="errors.lastName" class="mt-2 block text-sm text-rose-600">{{ errors.lastName }}</span>
        </label>

        <label class="block">
          <span class="mb-2 block text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Email</span>
        <input
          v-model="model.email"
          type="email"
          placeholder="guest@example.com"
          class="kiosk-field"
        >
        <span v-if="errors.email" class="mt-2 block text-sm text-rose-600">{{ errors.email }}</span>
        </label>

        <label class="block">
          <span class="mb-2 block text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Secondary email</span>
        <input
          v-model="model.secondaryEmail"
          type="email"
          placeholder="secondary@example.com"
          class="kiosk-field"
        >
        </label>

        <label class="block">
          <span class="mb-2 block text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Phone number</span>
        <div class="grid gap-2 sm:grid-cols-[8rem_1fr]">
          <input
            v-model="model.dialCode"
            type="text"
            placeholder="+43"
            class="kiosk-field"
          >
          <input
            v-model="model.phone"
            type="tel"
            placeholder="555 010 1234"
            class="kiosk-field"
          >
        </div>
        <span v-if="errors.phone" class="mt-2 block text-sm text-rose-600">{{ errors.phone }}</span>
        </label>

        <label class="block md:col-span-2">
          <span class="mb-2 block text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Date of birth</span>
        <input
          v-model="model.dateOfBirth"
          type="date"
          class="kiosk-field"
        >
        <span v-if="errors.dateOfBirth" class="mt-2 block text-sm text-rose-600">{{ errors.dateOfBirth }}</span>
        </label>
      </div>
    </section>

    <div v-if="reservationMethod === 'no_booking'" class="space-y-6">
      <section class="rounded-[28px] bg-blue-50/70 p-4 ring-1 ring-blue-100 sm:p-5">
        <div class="mb-5">
          <p class="kiosk-section-label text-blue-700">Stay preferences</p>
          <p class="mt-2 text-sm text-slate-600">Add the optional stay details that help us prepare the walk-in reservation.</p>
        </div>

        <div class="grid gap-4 sm:gap-5 md:grid-cols-2">
        <label class="block">
          <span class="mb-2 block text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Number of guests</span>
          <input
            v-model.number="model.guestCount"
            type="number"
            min="1"
            max="5"
            class="kiosk-field"
          >
          <span v-if="errors.guestCount" class="mt-2 block text-sm text-rose-600">{{ errors.guestCount }}</span>
        </label>

        <label class="block">
          <span class="mb-2 block text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Special requests</span>
          <input
            v-model="model.specialRequests"
            type="text"
            placeholder="Optional notes for the stay"
            class="kiosk-field"
          >
        </label>

        <label class="block md:col-span-2">
          <span class="mb-2 block text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Street</span>
          <input
            v-model="model.address"
            type="text"
            placeholder="Street and number"
            class="kiosk-field"
          >
        </label>

        <label class="block">
          <span class="mb-2 block text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">City</span>
          <input
            v-model="model.city"
            type="text"
            placeholder="Optional city"
            class="kiosk-field"
          >
        </label>

        <label class="block">
          <span class="mb-2 block text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Postal code</span>
          <input
            v-model="model.postalCode"
            type="text"
            placeholder="Optional postal code"
            class="kiosk-field"
          >
        </label>

        <label class="block md:col-span-2">
          <span class="mb-2 block text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Country</span>
          <input
            v-model="model.country"
            type="text"
            placeholder="AT or Austria"
            class="kiosk-field"
          >
        </label>

        <label class="block">
          <span class="mb-2 block text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">State/Region</span>
          <input
            v-model="model.state"
            type="text"
            placeholder="State or region"
            class="kiosk-field"
          >
        </label>

        <label class="block">
          <span class="mb-2 block text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">UID</span>
          <input
            v-model="model.uid"
            type="text"
            placeholder="Optional UID"
            class="kiosk-field"
          >
        </label>
        </div>
      </section>
    </div>
  </div>
</template>
