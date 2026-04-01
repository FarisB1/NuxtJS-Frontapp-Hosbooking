<template>
  <div class="kiosk-page-shell">
    <div class="kiosk-page-stack">
      <section class="kiosk-panel rounded-[24px] px-4 py-3 sm:px-5 sm:py-3.5">
        <div class="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
          <div class="min-w-0">
            <p class="text-xl font-semibold tracking-[0.02em] text-slate-900 sm:text-2xl">HOSBooking</p>
            <p class="mt-1 text-xs uppercase tracking-[0.24em] text-slate-400">Arrival desk</p>
          </div>
          <div class="hidden h-7 w-px bg-slate-200 sm:block" />
          <p class="text-xs font-semibold uppercase tracking-[0.32em] text-emerald-800 sm:text-sm">
            Self Check-In Suite
          </p>
          <div class="flex w-full items-center justify-between gap-2 rounded-full bg-white/90 px-3 py-2 ring-1 ring-slate-200 sm:ml-auto sm:w-auto sm:justify-start">
            <label for="language" class="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500 sm:text-xs">
              Language
            </label>
            <select
              id="language"
              :value="store.language"
              class="bg-transparent text-sm font-semibold text-slate-900 outline-none"
              @change="updateLanguage"
            >
              <option v-for="option in languageOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </option>
            </select>
          </div>
        </div>
      </section>

      <section class="kiosk-fixed-panel rounded-[30px] bg-[linear-gradient(135deg,rgba(249,250,246,0.96),rgba(255,255,255,0.90),rgba(244,247,242,0.94))] p-4 ring-1 ring-white/80 sm:rounded-[34px] sm:p-6">
        <div class="flex flex-col gap-3 rounded-[26px] bg-white/75 p-4 ring-1 ring-white/80 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.28em] text-emerald-800">Choose an option</p>
            <p class="mt-1 text-sm text-slate-500">Select the booking type.</p>
          </div>
          <span class="w-fit rounded-full bg-white px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-800 ring-1 ring-slate-200">
            3 options
          </span>
        </div>

        <div
          v-if="store.selectedReservationMethod === 'online'"
          ref="bookingLookupPanel"
          class="mt-4 rounded-[26px] bg-white/92 p-4 shadow-[0_18px_48px_rgba(24,36,54,0.08)] ring-1 ring-slate-200 sm:rounded-[30px] sm:p-6"
        >
          <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.28em] text-emerald-800">Already have booking</p>
              <h2 class="mt-2 text-xl font-semibold text-slate-900 sm:text-2xl">Booking ID</h2>
            </div>
            <div class="rounded-full bg-emerald-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-800 ring-1 ring-emerald-100">
              Search
            </div>
          </div>

          <div class="mt-4 flex flex-col gap-3 md:flex-row">
            <input
              :value="store.bookingLookupId"
              type="text"
              placeholder="Enter booking ID"
              class="kiosk-field"
              @input="updateBookingId"
              @keyup.enter="searchBooking"
            >
            <KioskButton variant="primary" block :disabled="store.isSearchingBooking || !store.bookingLookupId.trim()" @click="searchBooking">
              {{ store.isSearchingBooking ? 'Searching...' : 'Search' }}
            </KioskButton>
          </div>

          <div
            v-if="store.apiError"
            class="mt-4 rounded-[24px] bg-amber-50 p-4 text-sm text-amber-800 ring-1 ring-amber-200"
          >
            {{ store.apiError }}
          </div>

          <div
            v-if="store.existingBooking"
            class="mt-4 rounded-[24px] bg-emerald-50/80 p-4 ring-1 ring-emerald-200"
          >
            <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p class="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">Reservation found</p>
                <p class="mt-2 text-xl font-semibold text-slate-900">{{ store.existingBooking.guestName }}</p>
                <p class="mt-2 text-sm text-slate-600">
                  {{ store.existingBooking.bookingId }} ·
                  {{ store.existingBooking.arrivalDate ? formatDateTime(store.existingBooking.arrivalDate) : 'Arrival unavailable' }}
                </p>
              </div>

              <div class="flex flex-col gap-3 sm:flex-row">
                <KioskButton variant="ghost" block @click="store.clearApiError">Search again</KioskButton>
                <KioskButton variant="primary" block @click="continueExistingBooking">Open booking</KioskButton>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-4 grid flex-1 auto-rows-fr gap-4 md:grid-cols-3">
          <div
            v-for="card in reservationCards"
            :key="card.id"
            class="min-h-0"
            @click="startReservation(card.id)"
          >
            <KioskCard :title="card.title" :description="card.description" :icon="card.icon" :eyebrow="card.eyebrow" />
          </div>
        </div>

      </section>
    </div>
  </div>
</template>


<script setup lang="ts">
import type { LanguageCode, ReservationMethod } from '~~/types/kiosk'
import { useKioskStore } from '~~/stores/kiosk'
import { formatDateTime } from '~~/utils/mockData'

const store = useKioskStore()
const router = useRouter()
const bookingLookupPanel = ref<HTMLElement | null>(null)

const languageOptions = [
  { value: 'en', label: 'English' },
]

const reservationCards: Array<{ id: ReservationMethod, title: string, description: string, icon: string, eyebrow: string }> = [
  { id: 'online', title: 'Already have booking', description: 'Search with booking ID.', icon: '🌐', eyebrow: 'Existing' },
  { id: 'no_booking', title: 'No booking', description: 'Create a walk-in stay.', icon: '🛎️', eyebrow: 'Walk-in' },
  { id: 'company', title: 'Reserved by company', description: 'Continue company booking.', icon: '🏢', eyebrow: 'Business' },
]

const startReservation = async (method: ReservationMethod) => {
  store.selectReservationMethod(method)
  if (method === 'online') {
    await nextTick()
    bookingLookupPanel.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return
  }
  await router.push('/details')
}

const updateBookingId = (event: Event) => {
  const target = event.target as HTMLInputElement | null
  store.updateBookingLookupId(target?.value || '')
}

const searchBooking = async () => {
  const result = await store.searchExistingBooking()
  if (result) {
    await router.push('/booking')
  }
}

const continueExistingBooking = async () => {
  if (!store.existingBooking) return
  await router.push('/booking')
}

const updateLanguage = (event: Event) => {
  const target = event.target as HTMLSelectElement | null
  if (!target) return
  store.language = target.value as LanguageCode
  void store.bootstrapApi()
}

onMounted(() => {
  void store.bootstrapApi()
})
</script>
