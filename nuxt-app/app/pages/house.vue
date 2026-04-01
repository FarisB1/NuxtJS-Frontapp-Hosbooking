<script setup lang="ts">
import { useKioskStore } from '~~/stores/kiosk'
import { formatCurrency, formatDateTime } from '~~/utils/mockData'

definePageMeta({
  middleware: ['details-required'],
})

const store = useKioskStore()
const router = useRouter()
const route = useRoute()

const selectedHouse = computed(() => store.walkInSelectedHouse)
const houseInfo = computed<Record<string, any>>(() => (selectedHouse.value?.house as Record<string, any>) || {})
const rooms = computed(() => store.walkInRooms)
const selectedRoom = computed<Record<string, any> | null>(() => store.walkInSelectedRoom)
const selectedArticleIds = computed(() => store.walkInSelectedArticleIds)

onMounted(async () => {
  if (store.selectedReservationMethod !== 'no_booking' || !store.walkInHouseToken) {
    await router.replace('/availability')
    return
  }

  if (!store.walkInRooms.length) {
    await store.loadWalkInHouse()
  }
})

const roomPrice = (room: Record<string, any>) => {
  const firstRate = Array.isArray(room.ratePlans) ? room.ratePlans[0] : null
  const price = firstRate?.price || room.calenderPrice || 0
  const numeric = typeof price === 'number' ? price : Number.parseFloat(`${price}`)
  return Number.isFinite(numeric) ? numeric : 0
}

const chooseRoom = async (room: Record<string, unknown>) => {
  await store.prepareWalkInQuote(room)
}

const createReservation = async () => {
  const summary = await store.createWalkInReservation()
  if (!summary) return
  await router.push('/invoice')
}

const goBack = async () => {
  await router.push('/availability')
}
</script>

<template>
  <div class="kiosk-page-shell">
    <div class="kiosk-page-stack">
      <ProgressStepper :steps="store.progressSteps" :current-index="store.getStepIndex(route.path)" />

      <section class="grid gap-4 xl:grid-cols-[1.04fr_0.96fr] xl:gap-6">
        <div class="kiosk-fixed-panel rounded-[34px] bg-[linear-gradient(135deg,rgba(249,250,246,0.96),rgba(255,255,255,0.90),rgba(244,247,242,0.94))] p-5 ring-1 ring-white/80 sm:p-6">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.28em] text-emerald-800">Hotel rooms</p>
            <h1 class="mt-2 text-3xl font-semibold text-slate-900 sm:text-4xl">{{ houseInfo.name || selectedHouse?.name || 'Selected hotel' }}</h1>
            <p class="mt-2 text-sm text-slate-600">
              {{ houseInfo.street || selectedHouse?.street || '' }} {{ houseInfo.city || selectedHouse?.city || '' }}
            </p>
            <p class="mt-3 text-sm text-slate-600">
              {{ formatDateTime(`${store.walkInSearch.checkIn}T15:00:00`) }} to {{ formatDateTime(`${store.walkInSearch.checkOut}T11:00:00`) }}
            </p>
          </div>

          <div
            v-if="store.apiError"
            class="mt-5 rounded-[24px] bg-amber-50 p-4 text-sm text-amber-800 ring-1 ring-amber-200"
          >
            {{ store.apiError }}
          </div>

          <div v-if="store.isLoadingWalkInHouse" class="mt-6 rounded-[24px] bg-white/90 p-6 text-slate-600 ring-1 ring-slate-200">
            Loading rooms...
          </div>

          <div v-else class="kiosk-scroll-region mt-6 pr-1 kiosk-scrollbar">
            <div class="grid gap-4">
              <div
                v-for="room in rooms"
                :key="`${room.id || room.name}`"
                class="rounded-[28px] bg-white/92 p-5 shadow-[0_18px_48px_rgba(24,36,54,0.08)] ring-1 transition"
                :class="selectedRoom && selectedRoom.id === room.id ? 'ring-emerald-300' : 'ring-slate-200'"
              >
                <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p class="text-2xl font-semibold text-slate-900">{{ room.name }}</p>
                    <p class="mt-2 text-sm text-slate-600">{{ room.description || 'No room description available.' }}</p>
                    <div class="mt-3 flex flex-wrap gap-2 text-sm text-slate-500">
                      <span>{{ room.maximumGuest || '1' }} guests max</span>
                      <span>•</span>
                      <span>{{ room.availableRooms || 0 }} room(s) available</span>
                    </div>
                  </div>
                  <div class="flex flex-col gap-3 lg:items-end">
                    <p class="text-3xl font-semibold text-slate-900">{{ formatCurrency(roomPrice(room)) }}</p>
                    <KioskButton
                      variant="primary"
                      size="md"
                      :disabled="store.isPreparingWalkInQuote"
                      @click="chooseRoom(room)"
                    >
                      {{ store.isPreparingWalkInQuote && selectedRoom?.id === room.id ? 'Preparing...' : 'Select room' }}
                    </KioskButton>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <aside class="kiosk-fixed-panel rounded-[34px] bg-[linear-gradient(145deg,#10261f,#163a31_52%,#1f5a4d)] p-6 text-white shadow-[0_32px_80px_rgba(15,23,42,0.22)] sm:p-8">
          <p class="text-sm uppercase tracking-[0.3em] text-emerald-100/80">Selection</p>
          <h2 class="mt-4 text-3xl font-semibold">{{ selectedRoom?.name || 'Choose a room' }}</h2>
          <p class="mt-3 text-base leading-7 text-emerald-50/85">
            After room selection the app uses the same website sequence: `addToCart` then `calculatePrice`, and finally `makeWalkIn` when you confirm.
          </p>

          <div v-if="store.invoice" class="mt-6 rounded-[24px] bg-white/10 p-4 ring-1 ring-white/10">
            <p class="text-xs uppercase tracking-[0.2em] text-emerald-100">Estimated total</p>
            <p class="mt-2 text-3xl font-semibold text-white">{{ formatCurrency(store.invoice.total) }}</p>
          </div>

          <div v-if="store.walkInAvailableArticles.length" class="mt-6 rounded-[24px] bg-white/10 p-5 ring-1 ring-white/10">
            <p class="text-sm font-semibold text-white">Optional extras</p>
            <div class="mt-4 space-y-3">
              <label
                v-for="article in store.walkInAvailableArticles"
                :key="`${article.id}`"
                class="flex items-start gap-3 rounded-[18px] bg-white/8 p-3"
              >
                <input
                  :checked="selectedArticleIds.includes(`${article.id}`)"
                  type="checkbox"
                  class="mt-1 h-4 w-4 rounded border-white/30 bg-transparent"
                  @change="store.toggleWalkInArticle(`${article.id}`)"
                >
                <span class="min-w-0">
                  <span class="block font-semibold text-white">{{ article.name }}</span>
                  <span class="mt-1 block text-sm text-emerald-50/80">{{ formatCurrency(Number(article.articlePrice || 0)) }}</span>
                </span>
              </label>
            </div>
          </div>

          <div class="mt-8 flex flex-col gap-3">
            <KioskButton variant="ghost" @click="goBack">Back</KioskButton>
            <KioskButton
              variant="primary"
              :disabled="!selectedRoom || store.isPreparingInvoice"
              @click="createReservation"
            >
              {{ store.isPreparingInvoice ? 'Creating reservation...' : 'Create walk-in booking' }}
            </KioskButton>
          </div>
        </aside>
      </section>
    </div>
  </div>
</template>
