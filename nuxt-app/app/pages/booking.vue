<script setup lang="ts">
import { apiClient } from '~~/apiClient'
import { getCheckInPins } from '~~/services/api'
import { useKioskStore } from '~~/stores/kiosk'
import { formatCurrency, formatDateTime } from '~~/utils/mockData'

definePageMeta({
  middleware: ['booking-required'],
})

const store = useKioskStore()
const router = useRouter()
const route = useRoute()
const loadingPins = ref(false)
const pinError = ref('')
const pins = ref<Array<{ number: string, passCode: string, slotOrPassCode?: string }>>([])

const asRecord = (value: unknown): Record<string, any> =>
  value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, any> : {}

const normalizePinRooms = (input: unknown) => {
  const directRooms = Array.isArray(input) ? input : []
  const wrappedRooms = Array.isArray(asRecord(input).rooms) ? asRecord(input).rooms : []
  const source = directRooms.length ? directRooms : wrappedRooms

  return source
    .map((entry, index) => {
      const room = asRecord(entry)
      const number = `${room.number || room.roomNumber || index + 1}`
      const passCode = `${room.passCode || room.slotOrPassCode || room.pin || ''}`.trim()
      const slotOrPassCode = `${room.slotOrPassCode || ''}`.trim()

      if (!passCode) return null

      return {
        number,
        passCode,
        slotOrPassCode: slotOrPassCode || undefined,
      }
    })
    .filter((room): room is { number: string, passCode: string, slotOrPassCode?: string } => Boolean(room))
}

const booking = computed(() => store.existingBooking)

const detailResponse = computed<Record<string, any>>(() => asRecord(booking.value?.raw?.detail))
const detail = computed<Record<string, any>>(() => asRecord(detailResponse.value.detail))
const reservation = computed<Record<string, any>>(() => asRecord(detail.value.reservation))
const customer = computed<Record<string, any>>(() => asRecord(detail.value.customer || reservation.value.customer))
const house = computed<Record<string, any>>(() => asRecord(detail.value.house))
const houseContact = computed<Record<string, any>>(() => (house.value.contact as Record<string, any>) || {})
const amount = computed<Record<string, any>>(() => (reservation.value.amount as Record<string, any>) || {})
const rooms = computed<any[]>(() => Array.isArray(detail.value.rooms) ? detail.value.rooms : [])
const guestSheet = computed<Record<string, any>>(() => (reservation.value.guestSheet as Record<string, any>) || {})
const reservationStatus = computed<Record<string, any>>(() => (reservation.value.status as Record<string, any>) || {})
const fiscal = computed<Record<string, any>>(() => (reservation.value.fiscal as Record<string, any>) || {})
const formConfig = computed<Record<string, any>>(() => asRecord(detailResponse.value.formConfig || reservation.value.formConfig))
const source = computed<Record<string, any>>(() => (reservation.value.source as Record<string, any>) || {})
const scrollLinks = [
  { id: 'overview', label: 'Overview' },
  { id: 'stay', label: 'Stay' },
  { id: 'guest', label: 'Guest' },
  { id: 'rooms', label: 'Rooms' },
  { id: 'hotel', label: 'Hotel' },
  { id: 'checkin', label: 'Check-in' },
]

const parseAmount = (value: unknown) => {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : Number.NaN
  }

  if (typeof value === 'string') {
    const normalized = value.replace(/[^0-9.,-]/g, '').replace(',', '.')
    const parsed = Number.parseFloat(normalized)
    return Number.isFinite(parsed) ? parsed : Number.NaN
  }

  return Number.NaN
}

const totalAmount = computed(() => {
  const value = parseAmount(amount.value.total)
  return Number.isFinite(value) ? value : 0
})

const paidAmount = computed(() => {
  const primary = parseAmount(amount.value.realPaid)
  if (Number.isFinite(primary)) return primary

  const fallback = parseAmount(amount.value.paid)
  return Number.isFinite(fallback) ? fallback : 0
})

const bookingPrice = computed(() => {
  if (amountDue.value > 0) return amountDue.value
  if (totalAmount.value > 0) return totalAmount.value
  return paidAmount.value
})

const amountDue = computed(() => {
  const explicitBalance = parseAmount(amount.value.balance)
  if (Number.isFinite(explicitBalance) && explicitBalance > 0) {
    return explicitBalance
  }

  const derivedBalance = totalAmount.value - paidAmount.value
  if (Number.isFinite(derivedBalance) && derivedBalance > 0) {
    return Number(derivedBalance.toFixed(2))
  }

  if (amount.value.haveBalance) {
    return totalAmount.value
  }

  return 0
})

const isAlreadyPaid = computed(() => amountDue.value <= 0 && paidAmount.value > 0)

const paymentStatusText = computed(() =>
  amount.value.prePaid ? 'Prepaid online' : amountDue.value > 0 ? 'Payment due on arrival' : 'No balance due',
)

const travellerRows = computed(() =>
  rooms.value.flatMap(room =>
    (Array.isArray(room.travellers) ? room.travellers : []).map((traveller: Record<string, any>, index: number) => ({
      roomCategory: room.category || `Room ${index + 1}`,
      firstName: traveller.firstName || 'Pending',
      lastName: traveller.lastName || 'traveller',
      email: traveller.email || 'Not provided',
      dob: traveller.dob || 'Not provided',
      type: traveller.type === '1' ? 'Adult' : 'Child',
    })),
  ),
)

const guestDisplayName = computed(() => {
  const fullName = `${customer.value.firstName || ''} ${customer.value.lastName || ''}`.trim()
  return customer.value.name || fullName || booking.value?.guestName || 'Guest'
})

const checkInDisplay = computed(() =>
  reservation.value.checkIn || booking.value?.arrivalDate || '',
)

const checkOutDisplay = computed(() =>
  reservation.value.checkOut || booking.value?.departureDate || '',
)

const amenities = computed<any[]>(() => Array.isArray(house.value.amenities) ? house.value.amenities.slice(0, 8) : [])
const staySummary = computed(() => ([
  { label: 'Check-in', value: checkInDisplay.value ? formatDateTime(checkInDisplay.value) : 'Unavailable' },
  { label: 'Check-out', value: checkOutDisplay.value ? formatDateTime(checkOutDisplay.value) : 'Unavailable' },
  { label: 'Guests', value: `${reservation.value.guests?.total || reservation.value.guests?.adults || '1'}` },
  { label: 'Rooms', value: `${reservation.value.totalRooms || rooms.value.length || '1'}` },
]))

const goBack = async () => {
  await router.push('/')
}

const continueFlow = async () => {
  await router.push('/details')
}

const loadPins = async () => {
  if (!booking.value?.reservationId || loadingPins.value) return

  loadingPins.value = true
  pinError.value = ''

  try {
    const result = await getCheckInPins(booking.value.reservationId)
    if (!result.success || !result.data) {
      const fallbackResponse = await apiClient.getCheckInRooms(
        booking.value.reservationId,
        reservation.value.referenceNumber || booking.value.bookingId,
      )
      const fallbackPins = normalizePinRooms(fallbackResponse)

      if (!fallbackPins.length) {
        pinError.value = result.message || 'Unable to fetch check-in PINs.'
        pins.value = []
        return
      }

      pins.value = fallbackPins
      pinError.value = ''
      return
    }

    pins.value = result.data
  }
  catch (error) {
    try {
      const fallbackResponse = await apiClient.getCheckInRooms(
        booking.value.reservationId,
        reservation.value.referenceNumber || booking.value.bookingId,
      )
      const fallbackPins = normalizePinRooms(fallbackResponse)

      if (fallbackPins.length) {
        pins.value = fallbackPins
        pinError.value = ''
        return
      }
    }
    catch {
    }

    pinError.value = error instanceof Error ? error.message : 'Unable to fetch check-in PINs.'
    pins.value = []
  }
  finally {
    loadingPins.value = false
  }
}

const goHome = async () => {
  store.resetAll()
  await router.push('/')
}
</script>

<template>
  <div class="kiosk-page-shell">
    <div class="kiosk-page-stack">
      <ProgressStepper :steps="store.progressSteps" :current-index="store.getStepIndex(route.path)" />

      <section
        v-if="booking"
        class="kiosk-fixed-panel rounded-[30px] bg-[linear-gradient(135deg,rgba(249,250,246,0.96),rgba(255,255,255,0.92),rgba(244,247,242,0.94))] p-4 ring-1 ring-white/80 sm:rounded-[36px] sm:p-7"
      >
        <div class="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p class="text-sm font-semibold uppercase tracking-[0.32em] text-emerald-800">Booking overview</p>
            <h1 class="mt-3 text-3xl font-semibold text-slate-900 sm:text-5xl">{{ guestDisplayName }}</h1>
            <p class="mt-3 max-w-3xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              {{
                isAlreadyPaid
                  ? 'This reservation is already paid. Review the booking details below and return home when you are done.'
                  : 'Review the reservation details returned by HOSBooking before continuing to the guest information step.'
              }}
            </p>
            <div class="mt-5 rounded-[24px] bg-white/88 p-4 ring-1 ring-slate-200">
              <p class="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">Next action</p>
              <p class="mt-2 text-sm leading-6 text-slate-600">
                {{
                  isAlreadyPaid
                    ? 'No additional payment is required. Review the details below and return home when finished.'
                    : 'If everything looks correct, continue to guest details to prepare the invoice and check-in.'
                }}
              </p>
            </div>
            <div class="mt-6 grid gap-3 sm:grid-cols-2">
              <div
                v-for="item in staySummary"
                :key="item.label"
                class="rounded-[22px] bg-white/86 p-4 ring-1 ring-slate-200"
              >
                <p class="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">{{ item.label }}</p>
                <p class="mt-2 text-base font-semibold text-slate-900">{{ item.value }}</p>
              </div>
            </div>
          </div>

          <div class="rounded-[30px] bg-[linear-gradient(135deg,#19322b,#22473e_52%,#2e6d60)] p-5 text-white shadow-[0_30px_70px_rgba(24,36,54,0.18)] sm:p-6">
            <p class="text-xs font-semibold uppercase tracking-[0.26em] text-emerald-100/80">Reservation health</p>
            <div class="mt-5 grid gap-3 sm:grid-cols-3">
              <div class="rounded-[24px] bg-white/10 p-4 ring-1 ring-white/10">
                <p class="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-100">Booking ID</p>
                <p class="mt-2 text-lg font-semibold text-white">{{ booking.bookingId }}</p>
              </div>
              <div class="rounded-[24px] bg-white/10 p-4 ring-1 ring-white/10">
                <p class="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-100">Status</p>
                <p class="mt-2 text-lg font-semibold text-white">{{ reservationStatus.isConfirmed ? 'Confirmed' : booking.status }}</p>
              </div>
              <div class="rounded-[24px] bg-white p-4 text-slate-900">
                <p class="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Price</p>
                <p class="mt-2 text-2xl font-semibold">
                  {{ formatCurrency(bookingPrice) }}
                </p>
              </div>
            </div>

            <div class="mt-5 rounded-[24px] bg-white/10 p-4 ring-1 ring-white/10">
              <p class="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-100">Next action</p>
              <p class="mt-2 text-lg font-semibold text-white">
                {{ isAlreadyPaid ? 'This booking is already settled. Review the reservation details and return home when finished.' : 'Confirm guest details and continue to check-in completion.' }}
              </p>
            </div>
          </div>
        </div>

        <div class="mt-6 flex flex-nowrap gap-3 overflow-x-auto pb-1 kiosk-scrollbar">
          <a
            v-for="link in scrollLinks"
            :key="link.id"
            :href="`#${link.id}`"
            class="shrink-0 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:bg-emerald-50 hover:text-emerald-800"
          >
            {{ link.label }}
          </a>
        </div>

        <div class="kiosk-scroll-region mt-6 pr-1 kiosk-scrollbar">
          <div class="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
            <section id="overview" class="rounded-[30px] bg-white/92 p-6 shadow-[0_24px_70px_rgba(15,23,42,0.06)] ring-1 ring-slate-200 sm:p-7">
              <p class="text-sm font-semibold uppercase tracking-[0.28em] text-slate-500">Overview</p>
              <div class="mt-5 grid gap-4 md:grid-cols-2">
                <div class="rounded-[22px] bg-slate-50 p-4">
                  <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Reference</p>
                  <p class="mt-2 text-xl font-semibold text-slate-900">{{ reservation.referenceNumber || booking.bookingId }}</p>
                </div>
                <div class="rounded-[22px] bg-slate-50 p-4">
                  <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Created</p>
                  <p class="mt-2 text-xl font-semibold text-slate-900">{{ reservation.madeOn ? formatDateTime(reservation.madeOn) : 'Unavailable' }}</p>
                </div>
                <div class="rounded-[22px] bg-slate-50 p-4">
                  <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Source</p>
                  <p class="mt-2 text-xl font-semibold text-slate-900">{{ source.name || 'Unknown source' }}</p>
                </div>
                <div class="rounded-[22px] bg-slate-50 p-4">
                  <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Show code</p>
                  <p class="mt-2 break-all text-sm font-medium text-slate-700">{{ reservation.showCode || 'Unavailable' }}</p>
                </div>
              </div>
            </section>

            <section id="stay" class="rounded-[30px] bg-[linear-gradient(135deg,#132722,#1b3d35_55%,#285f53)] p-6 text-white shadow-[0_24px_70px_rgba(15,23,42,0.16)] sm:p-7">
              <p class="text-sm font-semibold uppercase tracking-[0.28em] text-emerald-100">Stay</p>
              <p class="mt-4 text-3xl font-semibold">{{ house.name || 'Property' }}</p>
              <div class="mt-5 space-y-4 text-base text-slate-200">
                <div class="flex items-center justify-between">
                  <span>Check-in</span>
                  <span class="font-semibold text-white">{{ checkInDisplay ? formatDateTime(checkInDisplay) : 'Unavailable' }}</span>
                </div>
                <div class="flex items-center justify-between">
                  <span>Check-out</span>
                  <span class="font-semibold text-white">{{ checkOutDisplay ? formatDateTime(checkOutDisplay) : 'Unavailable' }}</span>
                </div>
                <div class="flex items-center justify-between">
                  <span>Nights</span>
                  <span class="font-semibold text-white">{{ reservation.totalNights || '1' }}</span>
                </div>
                <div class="flex items-center justify-between">
                  <span>Guests</span>
                  <span class="font-semibold text-white">{{ reservation.guests?.total || reservation.guests?.adults || '1' }}</span>
                </div>
                <div class="flex items-center justify-between">
                  <span>Room count</span>
                  <span class="font-semibold text-white">{{ reservation.totalRooms || rooms.length || '1' }}</span>
                </div>
              </div>
            </section>

            <section id="guest" class="rounded-[30px] bg-white/92 p-6 shadow-[0_24px_70px_rgba(15,23,42,0.06)] ring-1 ring-slate-200 sm:p-7">
              <p class="text-sm font-semibold uppercase tracking-[0.28em] text-slate-500">Guest and billing</p>
              <div class="mt-5 grid gap-4 md:grid-cols-2">
                <div class="rounded-[22px] bg-emerald-50/70 p-4 ring-1 ring-emerald-100">
                  <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Lead guest</p>
                  <p class="mt-2 text-xl font-semibold text-slate-900">{{ guestDisplayName }}</p>
                  <p class="mt-2 text-sm text-slate-600">{{ customer.secondaryEmail || customer.email || 'No email provided' }}</p>
                  <p class="mt-1 text-sm text-slate-600">{{ customer.contactNumber || booking.phone || 'No phone provided' }}</p>
                </div>
                <div class="rounded-[22px] bg-emerald-50/70 p-4 ring-1 ring-emerald-100">
                  <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Address</p>
                  <p class="mt-2 text-sm leading-7 text-slate-700">
                    {{ customer.street || 'Street unavailable' }}<br>
                    {{ customer.postalCode || '' }} {{ customer.city || '' }}<br>
                    {{ customer.countryName || customer.country || 'Country unavailable' }}
                  </p>
                </div>
              </div>

              <div class="mt-5 rounded-[24px] border border-slate-100 p-4">
                <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Payment status</p>
                <div class="mt-3 flex flex-wrap items-center gap-3">
                  <span class="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800">{{ paymentStatusText }}</span>
                  <span class="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">
                    {{ amount.haveBalance ? 'Outstanding balance' : 'Settled' }}
                  </span>
                </div>
                <div class="mt-4 grid gap-3 sm:grid-cols-3">
                  <div class="rounded-[20px] bg-slate-50 p-4">
                    <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Total</p>
                    <p class="mt-2 text-lg font-semibold text-slate-900">{{ formatCurrency(totalAmount) }}</p>
                  </div>
                  <div class="rounded-[20px] bg-slate-50 p-4">
                    <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Paid</p>
                    <p class="mt-2 text-lg font-semibold text-slate-900">{{ formatCurrency(paidAmount) }}</p>
                  </div>
                  <div class="rounded-[20px] bg-slate-50 p-4">
                    <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Balance</p>
                    <p class="mt-2 text-lg font-semibold text-slate-900">{{ formatCurrency(amountDue) }}</p>
                  </div>
                </div>
              </div>
            </section>

            <section id="rooms" class="rounded-[30px] bg-white/92 p-6 shadow-[0_24px_70px_rgba(15,23,42,0.06)] ring-1 ring-slate-200 sm:p-7">
              <p class="text-sm font-semibold uppercase tracking-[0.28em] text-slate-500">Rooms and travellers</p>
              <div class="mt-5 grid gap-4">
                <div
                  v-for="(room, roomIndex) in rooms"
                  :key="room.detailId || roomIndex"
                  class="rounded-[24px] border border-slate-100 p-5"
                >
                  <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p class="text-xl font-semibold text-slate-900">{{ room.category || `Room ${roomIndex + 1}` }}</p>
                      <p class="mt-1 text-sm text-slate-500">Detail ID {{ room.detailId || 'N/A' }}</p>
                    </div>
                    <span class="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-100">
                      {{ Array.isArray(room.travellers) ? room.travellers.length : 0 }} traveller(s)
                    </span>
                  </div>

                  <div class="mt-4 grid gap-3 sm:grid-cols-2">
                    <div
                      v-for="(traveller, travellerIndex) in room.travellers"
                      :key="traveller.id || travellerIndex"
                      class="rounded-[20px] bg-slate-50 p-4"
                    >
                      <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Traveller {{ travellerIndex + 1 }}</p>
                      <p class="mt-2 text-lg font-semibold text-slate-900">
                        {{ traveller.firstName || traveller.lastName ? `${traveller.firstName} ${traveller.lastName}`.trim() : 'Guest data pending' }}
                      </p>
                      <p class="mt-2 text-sm text-slate-600">{{ traveller.email || 'No email' }}</p>
                      <p class="mt-1 text-sm text-slate-600">DOB: {{ traveller.dob || 'Not provided' }}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div v-if="travellerRows.length === 0" class="mt-5 rounded-[24px] bg-slate-50 p-5 text-slate-600">
                {{ isAlreadyPaid ? 'No traveller details were returned for this reservation.' : 'No traveller details have been completed yet. Continue to the details step to finish guest registration.' }}
              </div>
            </section>

            <section id="hotel" class="rounded-[30px] bg-white/92 p-6 shadow-[0_24px_70px_rgba(15,23,42,0.06)] ring-1 ring-slate-200 sm:p-7">
              <p class="text-sm font-semibold uppercase tracking-[0.28em] text-slate-500">Property</p>
              <div class="mt-5 grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
                <div class="overflow-hidden rounded-[24px] bg-slate-100">
                  <img
                    v-if="house.image"
                    :src="house.image"
                    :alt="house.name || 'Property image'"
                    class="h-full min-h-[18rem] w-full object-cover"
                  >
                  <div v-else class="flex h-full min-h-[18rem] items-center justify-center text-slate-400">
                    No property image
                  </div>
                </div>

                <div>
                  <p class="text-2xl font-semibold text-slate-900">{{ house.name || 'Property name unavailable' }}</p>
                  <p class="mt-3 text-base leading-7 text-slate-600">
                    {{ houseContact.street || 'Address unavailable' }}, {{ houseContact.postalCode || '' }} {{ houseContact.city || '' }}
                  </p>
                  <p class="mt-1 text-base text-slate-600">{{ houseContact.country || '' }} {{ houseContact.state || '' }}</p>

                  <div class="mt-5 grid gap-3 sm:grid-cols-2">
                    <div class="rounded-[20px] bg-slate-50 p-4">
                      <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Parking</p>
                      <p class="mt-2 text-sm text-slate-700">
                        {{ house.parking?.show ? house.parking?.info || 'Parking available' : 'Parking information unavailable' }}
                      </p>
                    </div>
                    <div class="rounded-[20px] bg-slate-50 p-4">
                      <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Coordinates</p>
                      <p class="mt-2 text-sm text-slate-700">
                        {{ houseContact.latitude || 'N/A' }}, {{ houseContact.longitude || 'N/A' }}
                      </p>
                    </div>
                  </div>

                  <div class="mt-5 flex flex-wrap gap-2">
                    <span
                      v-for="amenity in amenities"
                      :key="amenity.id"
                      class="rounded-full bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-100"
                    >
                      {{ amenity.name }}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section id="checkin" class="rounded-[30px] bg-slate-950 p-6 text-white shadow-[0_24px_70px_rgba(15,23,42,0.20)] sm:p-7">
              <p class="text-sm font-semibold uppercase tracking-[0.28em] text-blue-100">Check-in controls</p>
              <div class="mt-5 grid gap-4 md:grid-cols-2">
                <div class="rounded-[22px] bg-white/8 p-5">
                  <p class="text-xs font-semibold uppercase tracking-[0.18em] text-blue-100">Guest sheet</p>
                  <p class="mt-2 text-lg font-semibold">{{ guestSheet.uploaded ? 'Uploaded' : 'Pending' }}</p>
                  <p class="mt-2 text-sm leading-7 text-slate-300">
                    Provider: {{ guestSheet.settings?.providerName || 'Unavailable' }}<br>
                    Pre-registration: {{ guestSheet.settings?.canPreRegister ? 'Enabled' : 'Disabled' }}<br>
                    Passport upload: {{ guestSheet.settings?.canUpload ? 'Enabled' : 'Disabled' }}
                  </p>
                </div>
                <div class="rounded-[22px] bg-white/8 p-5">
                  <p class="text-xs font-semibold uppercase tracking-[0.18em] text-blue-100">Operational flags</p>
                  <p class="mt-2 text-sm leading-7 text-slate-300">
                    Online payment: {{ detail.haveOnlinePayment ? 'Available' : 'Unavailable' }}<br>
                    PIN rooms: {{ detail.haveCheckInPinRooms ? 'Enabled' : 'Disabled' }}<br>
                    Fiscal provider: {{ fiscal.settings?.providerName || 'Unavailable' }}
                  </p>
                </div>
              </div>

              <div v-if="store.flowCompleted" class="mt-5 rounded-[22px] border border-white/10 p-5">
                <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p class="text-xs font-semibold uppercase tracking-[0.18em] text-blue-100">Arrival access</p>
                    <p class="mt-2 text-lg font-semibold text-white">Load check-in PINs for room access</p>
                    <p class="mt-2 text-sm leading-7 text-slate-300">
                      Payment is complete. Use the button below to request the available room access codes.
                    </p>
                  </div>
                  <KioskButton variant="primary" block :disabled="loadingPins" @click="loadPins">
                    {{ loadingPins ? 'Loading PINs...' : 'Get check-in PINs' }}
                  </KioskButton>
                </div>

                <div v-if="pinError" class="mt-4 rounded-[18px] bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
                  {{ pinError }}
                </div>

                <div v-if="pins.length" class="mt-4 grid gap-3 md:grid-cols-2">
                  <div
                    v-for="pin in pins"
                    :key="pin.number"
                    class="rounded-[20px] bg-white p-4 text-slate-900"
                  >
                    <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Room {{ pin.number }}</p>
                    <p class="mt-3 text-4xl font-semibold tracking-[0.14em] text-slate-900">#{{ pin.passCode }}</p>
                    <p v-if="pin.slotOrPassCode" class="mt-2 text-sm text-slate-500">{{ pin.slotOrPassCode }}</p>
                  </div>
                </div>
              </div>

              <div class="mt-5 rounded-[22px] border border-white/10 p-5">
                <p class="text-xs font-semibold uppercase tracking-[0.18em] text-blue-100">Required form fields</p>
                <div class="mt-4 flex flex-wrap gap-2">
                  <span
                    v-for="(value, key) in formConfig"
                    :key="key"
                    class="rounded-full px-3 py-2 text-sm font-semibold ring-1"
                    :class="value === 'YES' ? 'bg-emerald-500/15 text-emerald-200 ring-emerald-400/30' : 'bg-slate-500/15 text-slate-200 ring-slate-400/20'"
                  >
                    {{ key }}: {{ value }}
                  </span>
                </div>
              </div>
            </section>
          </div>
        </div>

        <div class="kiosk-sticky-actions -mx-2 rounded-[26px] p-3 sm:mx-0 sm:rounded-[28px] sm:p-4">
          <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div class="px-1">
              <p class="text-sm font-semibold text-slate-900">Everything look correct?</p>
              <p class="mt-1 text-sm text-slate-500">Use the main action below to keep the guest journey moving.</p>
            </div>
            <div class="flex flex-col gap-3 sm:flex-row">
              <KioskButton variant="ghost" block @click="goBack">{{ store.flowCompleted ? 'Back to welcome' : 'Back to search' }}</KioskButton>
              <KioskButton v-if="store.flowCompleted || isAlreadyPaid" variant="primary" block @click="goHome">Home</KioskButton>
              <KioskButton v-else variant="primary" block @click="continueFlow">Continue to guest details</KioskButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
