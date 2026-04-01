<script setup lang="ts">
import type { CustomerDetails } from '~~/types/kiosk'
import { useKioskStore } from '~~/stores/kiosk'
import { emptyCustomerDetails } from '~~/utils/mockData'

definePageMeta({
  middleware: ['details-required'],
})

const store = useKioskStore()
const router = useRouter()
const route = useRoute()

const form = ref<CustomerDetails>({ ...(store.customerDetails || emptyCustomerDetails()) })
const errors = ref<Partial<Record<keyof CustomerDetails, string>>>({})
const walkInDateErrors = ref<{ checkIn?: string, checkOut?: string }>({})
const walkInDates = ref({
  houseId: store.walkInSearch.houseId,
  checkIn: store.walkInSearch.checkIn,
  checkOut: store.walkInSearch.checkOut,
})

const validate = () => {
  const nextErrors: Partial<Record<keyof CustomerDetails, string>> = {}
  const nextWalkInDateErrors: { checkIn?: string, checkOut?: string } = {}
  const reservationMethod = store.selectedReservationMethod

  if (!form.value.firstName.trim()) nextErrors.firstName = 'First name is required.'
  if (!form.value.lastName.trim()) nextErrors.lastName = 'Last name is required.'
  if (!/^\S+@\S+\.\S+$/.test(form.value.email)) nextErrors.email = 'Enter a valid email address.'
  if (!form.value.phone.trim()) nextErrors.phone = 'Phone number is required.'
  if (!form.value.dateOfBirth) nextErrors.dateOfBirth = 'Date of birth is required.'

  if (reservationMethod === 'no_booking') {
    if (!Number.isInteger(form.value.guestCount) || form.value.guestCount < 1) {
      nextErrors.guestCount = 'Enter at least one guest.'
    }

    if (!walkInDates.value.checkIn) {
      nextWalkInDateErrors.checkIn = 'Choose a check-in date.'
    }

    if (!walkInDates.value.checkOut) {
      nextWalkInDateErrors.checkOut = 'Choose a check-out date.'
    }

    if (
      walkInDates.value.checkIn
      && walkInDates.value.checkOut
      && walkInDates.value.checkOut <= walkInDates.value.checkIn
    ) {
      nextWalkInDateErrors.checkOut = 'Check-out must be after check-in.'
    }
  }

  errors.value = nextErrors
  walkInDateErrors.value = nextWalkInDateErrors
  return Object.keys(nextErrors).length === 0 && Object.keys(nextWalkInDateErrors).length === 0
}

const goBack = async () => {
  await router.push('/')
}

const handleContinue = async () => {
  if (!validate()) return

  store.updateCustomerDetails(form.value)
  if (store.selectedReservationMethod === 'no_booking') {
    store.updateWalkInSearch({
      houseId: walkInDates.value.houseId,
      checkIn: walkInDates.value.checkIn,
      checkOut: walkInDates.value.checkOut,
    })
    const houses = await store.loadWalkInAvailability()
    if (!houses.length) return
    await router.push('/availability')
  }
  else {
    await store.prepareReservationInvoice()
    await router.push('/invoice')
  }
}
</script>

<template>
  <div class="kiosk-page-shell">
    <div class="kiosk-page-stack">
      <ProgressStepper :steps="store.progressSteps" :current-index="store.getStepIndex(route.path)" />

      <section class="kiosk-fixed-panel kiosk-panel rounded-[32px] p-6 sm:rounded-[36px] sm:p-8 lg:p-10">
        <div class="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p class="text-sm uppercase tracking-[0.3em] text-blue-600">Guest details</p>
            <h1 class="mt-3 text-3xl font-semibold text-slate-900 sm:text-4xl lg:text-5xl">Enter your information</h1>
          </div>
          <div class="rounded-2xl bg-blue-50 px-5 py-4 text-base font-medium text-slate-700 ring-1 ring-blue-100 sm:text-lg">
            {{ store.reservationLabel }}
          </div>
        </div>

        <div class="kiosk-scroll-region mt-8 pr-1 kiosk-scrollbar">
          <div
            v-if="store.selectedReservationMethod === 'no_booking'"
            class="mb-8 grid gap-4 rounded-[30px] bg-blue-50/70 p-4 ring-1 ring-blue-100 md:grid-cols-3 sm:p-5"
          >
            <div class="md:col-span-3">
              <p class="kiosk-section-label text-blue-700">Stay dates</p>
              <p class="mt-2 text-sm leading-6 text-slate-600">Choose hotel and dates.</p>
            </div>

            <label class="block">
              <span class="mb-2 block text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Hotel ID</span>
              <input
                v-model="walkInDates.houseId"
                type="text"
                placeholder="158"
                class="kiosk-field"
              >
            </label>

            <label class="block">
              <span class="mb-2 block text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Check-in date</span>
              <input
                v-model="walkInDates.checkIn"
                type="date"
                class="kiosk-field"
              >
              <span v-if="walkInDateErrors.checkIn" class="mt-2 block text-sm text-rose-600">{{ walkInDateErrors.checkIn }}</span>
            </label>

            <label class="block">
              <span class="mb-2 block text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Check-out date</span>
              <input
                v-model="walkInDates.checkOut"
                type="date"
                class="kiosk-field"
              >
              <span v-if="walkInDateErrors.checkOut" class="mt-2 block text-sm text-rose-600">{{ walkInDateErrors.checkOut }}</span>
            </label>

          </div>

          <CustomerForm
            v-model="form"
            :reservation-method="store.selectedReservationMethod"
            :errors="errors"
          />
        </div>

        <div
          v-if="store.apiError"
          class="mt-6 rounded-3xl bg-amber-50 p-5 text-base text-amber-800 ring-1 ring-amber-200"
        >
          {{ store.apiError }}
        </div>

        <div class="kiosk-sticky-actions -mx-2 rounded-[26px] p-3 sm:mx-0 sm:rounded-[28px] sm:p-4">
          <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div class="flex flex-col gap-3 sm:flex-row">
              <KioskButton variant="ghost" block @click="goBack">Back</KioskButton>
              <KioskButton variant="primary" block :disabled="store.isPreparingInvoice" @click="handleContinue">
                {{ store.isPreparingInvoice ? 'Preparing...' : 'Continue' }}
              </KioskButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
