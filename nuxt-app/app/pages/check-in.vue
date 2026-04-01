<script setup lang="ts">
import { getCheckInPins } from '~~/services/api'
import { useKioskStore } from '~~/stores/kiosk'
import { formatCurrency, formatDateTime } from '~~/utils/mockData'

definePageMeta({
  middleware: ['checkin-required'],
})

const store = useKioskStore()
const router = useRouter()
const route = useRoute()

const loadingPins = ref(false)
const pinError = ref('')
const pins = ref<Array<{ number: string, passCode: string, slotOrPassCode?: string }>>([])

const detailEnvelope = computed<Record<string, any>>(() =>
  (store.existingBooking?.raw?.detail as Record<string, any>) || {},
)
const detail = computed<Record<string, any>>(() =>
  (detailEnvelope.value.detail as Record<string, any>) || detailEnvelope.value,
)
const reservation = computed<Record<string, any>>(() =>
  (detail.value.reservation as Record<string, any>) || {},
)
const customer = computed<Record<string, any>>(() =>
  (detail.value.customer as Record<string, any>) || (reservation.value.customer as Record<string, any>) || {},
)
const house = computed<Record<string, any>>(() =>
  (detail.value.house as Record<string, any>) || {},
)
const rooms = computed<any[]>(() => Array.isArray(detail.value.rooms) ? detail.value.rooms : [])

const guestName = computed(() => {
  const fullName = `${customer.value.firstName || ''} ${customer.value.lastName || ''}`.trim()
  return customer.value.name || fullName || store.existingBooking?.guestName || 'Guest'
})

const loadPins = async () => {
  if (!store.existingBooking?.reservationId || loadingPins.value) return

  loadingPins.value = true
  pinError.value = ''

  try {
    const result = await getCheckInPins(store.existingBooking.reservationId)
    if (!result.success || !result.data) {
      pinError.value = result.message || 'Unable to fetch check-in PINs.'
      pins.value = []
      return
    }

    pins.value = result.data
  }
  finally {
    loadingPins.value = false
  }
}

const finish = async () => {
  await router.push('/success')
}
</script>

<template>
  <div class="kiosk-page-shell">
    <div class="kiosk-page-stack">
      <ProgressStepper :steps="store.progressSteps" :current-index="store.getStepIndex(route.path)" />

      <section class="grid gap-4 xl:grid-cols-[1.05fr_0.95fr] xl:gap-6">
        <div class="kiosk-fixed-panel rounded-[30px] bg-[linear-gradient(145deg,#10261f,#163a31_52%,#1f5a4d)] p-5 text-white shadow-[0_32px_80px_rgba(15,23,42,0.22)] sm:rounded-[34px] sm:p-8">
          <p class="text-sm uppercase tracking-[0.3em] text-emerald-100/80">Check-in</p>
          <h1 class="mt-4 text-3xl font-semibold sm:text-5xl">{{ guestName }}</h1>
          <p class="mt-4 max-w-2xl text-base leading-7 text-emerald-50/85 sm:text-lg sm:leading-8">
            Payment is complete. Review the stay details below, then load the room access PINs for arrival.
          </p>

          <div class="mt-8 grid gap-3 sm:grid-cols-2">
            <div class="rounded-[24px] bg-white/10 p-4 ring-1 ring-white/10">
              <p class="text-xs uppercase tracking-[0.22em] text-emerald-100">Reservation</p>
              <p class="mt-2 text-xl font-semibold text-white">{{ reservation.referenceNumber || store.existingBooking?.bookingId }}</p>
            </div>
            <div class="rounded-[24px] bg-white/10 p-4 ring-1 ring-white/10">
              <p class="text-xs uppercase tracking-[0.22em] text-emerald-100">Total paid</p>
              <p class="mt-2 text-xl font-semibold text-white">{{ formatCurrency(store.invoice?.total || 0) }}</p>
            </div>
            <div class="rounded-[24px] bg-white/10 p-4 ring-1 ring-white/10">
              <p class="text-xs uppercase tracking-[0.22em] text-emerald-100">Check-in</p>
              <p class="mt-2 text-lg font-semibold text-white">{{ reservation.checkIn ? formatDateTime(reservation.checkIn) : 'Unavailable' }}</p>
            </div>
            <div class="rounded-[24px] bg-white/10 p-4 ring-1 ring-white/10">
              <p class="text-xs uppercase tracking-[0.22em] text-emerald-100">Check-out</p>
              <p class="mt-2 text-lg font-semibold text-white">{{ reservation.checkOut ? formatDateTime(reservation.checkOut) : 'Unavailable' }}</p>
            </div>
          </div>

          <div class="mt-6 flex flex-col gap-4 sm:flex-row">
            <KioskButton variant="primary" block :disabled="loadingPins" @click="loadPins">
              {{ loadingPins ? 'Loading check-in PINs...' : 'Get check-in PINs' }}
            </KioskButton>
            <KioskButton variant="ghost" block @click="finish">Continue</KioskButton>
          </div>

          <div v-if="pinError" class="mt-5 rounded-[22px] bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
            {{ pinError }}
          </div>

          <div v-if="pins.length" class="mt-5 grid gap-3 sm:grid-cols-2">
            <div
              v-for="pin in pins"
              :key="pin.number"
              class="rounded-[24px] bg-white p-5 text-slate-900 shadow-[0_18px_34px_rgba(15,23,42,0.12)]"
            >
              <p class="text-xs uppercase tracking-[0.2em] text-slate-500">Room {{ pin.number }}</p>
              <p class="mt-3 text-4xl font-semibold tracking-[0.12em] text-slate-900">#{{ pin.passCode }}</p>
              <p v-if="pin.slotOrPassCode" class="mt-2 text-sm text-slate-500">{{ pin.slotOrPassCode }}</p>
            </div>
          </div>
        </div>

        <aside class="kiosk-fixed-panel kiosk-panel rounded-[30px] p-5 sm:rounded-[34px] sm:p-8">
          <div class="kiosk-scroll-region pr-1 kiosk-scrollbar">
            <p class="text-sm uppercase tracking-[0.28em] text-slate-500">Reservation details</p>

            <div class="mt-6 rounded-[28px] bg-slate-50 p-5 ring-1 ring-slate-200">
              <p class="text-xs uppercase tracking-[0.2em] text-slate-500">Guest</p>
              <p class="mt-2 text-2xl font-semibold text-slate-900">{{ guestName }}</p>
              <p class="mt-3 text-sm text-slate-600">{{ customer.email || 'No email provided' }}</p>
              <p class="mt-1 text-sm text-slate-600">{{ customer.contactNumber || customer.phone || 'No phone provided' }}</p>
            </div>

            <div class="mt-5 rounded-[28px] bg-slate-50 p-5 ring-1 ring-slate-200">
              <p class="text-xs uppercase tracking-[0.2em] text-slate-500">Property</p>
              <p class="mt-2 text-2xl font-semibold text-slate-900">{{ house.name || 'Property' }}</p>
              <p class="mt-3 text-sm leading-7 text-slate-600">
                {{ house.contact?.street || customer.street || 'Street unavailable' }}<br>
                {{ house.contact?.postalCode || customer.postalCode || '' }} {{ house.contact?.city || customer.city || '' }}<br>
                {{ house.contact?.country || customer.countryName || customer.country || '' }}
              </p>
            </div>

            <div class="mt-5 rounded-[28px] bg-slate-50 p-5 ring-1 ring-slate-200">
              <p class="text-xs uppercase tracking-[0.2em] text-slate-500">Rooms</p>
              <div class="mt-4 space-y-3">
                <div
                  v-for="(room, index) in rooms"
                  :key="room.detailId || index"
                  class="rounded-[20px] bg-white p-4 ring-1 ring-slate-200"
                >
                  <p class="text-lg font-semibold text-slate-900">{{ room.category || `Room ${index + 1}` }}</p>
                  <p class="mt-1 text-sm text-slate-500">
                    {{ Array.isArray(room.travellers) ? room.travellers.length : 0 }} traveller(s)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </section>
    </div>
  </div>
</template>
