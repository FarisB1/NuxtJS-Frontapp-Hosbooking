<script setup lang="ts">
import { useKioskStore } from '~~/stores/kiosk'
import { formatDateTime } from '~~/utils/mockData'

definePageMeta({
  middleware: ['details-required'],
})

const store = useKioskStore()
const router = useRouter()
const route = useRoute()

const houses = computed(() => store.walkInHouses)
const search = computed(() => store.walkInSearch)

onMounted(async () => {
  if (store.selectedReservationMethod !== 'no_booking') {
    await router.replace('/')
    return
  }

  if (!store.walkInHouses.length) {
    await store.loadWalkInAvailability()
  }
})

const selectHouse = async (house: Record<string, unknown>) => {
  store.selectWalkInHouse(house)
  await router.push('/house')
}

const goBack = async () => {
  await router.push('/details')
}
</script>

<template>
  <div class="kiosk-page-shell">
    <div class="kiosk-page-stack">
      <ProgressStepper :steps="store.progressSteps" :current-index="store.getStepIndex(route.path)" />

      <section class="kiosk-fixed-panel rounded-[34px] bg-[linear-gradient(135deg,rgba(249,250,246,0.96),rgba(255,255,255,0.90),rgba(244,247,242,0.94))] p-5 ring-1 ring-white/80 sm:p-6">
        <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.28em] text-emerald-800">Walk-in availability</p>
            <h1 class="mt-2 text-3xl font-semibold text-slate-900 sm:text-4xl">Choose a hotel</h1>
            <p class="mt-2 text-sm text-slate-600">
              Hotels are loaded from the same availability endpoint as the website for the default same-day walk-in search.
            </p>
          </div>
          <div class="rounded-[22px] bg-white/90 px-4 py-3 text-sm text-slate-700 ring-1 ring-slate-200">
            {{ formatDateTime(`${search.checkIn}T15:00:00`) }} to {{ formatDateTime(`${search.checkOut}T11:00:00`) }}
          </div>
        </div>

        <div
          v-if="store.apiError"
          class="mt-5 rounded-[24px] bg-amber-50 p-4 text-sm text-amber-800 ring-1 ring-amber-200"
        >
          {{ store.apiError }}
        </div>

        <div v-if="store.isLoadingWalkInAvailability" class="mt-6 rounded-[24px] bg-white/90 p-6 text-slate-600 ring-1 ring-slate-200">
          Loading hotel availability...
        </div>

        <div v-else class="kiosk-scroll-region mt-6 pr-1 kiosk-scrollbar">
          <div class="grid gap-4">
            <button
              v-for="house in houses"
              :key="`${house.id || house.link}`"
              type="button"
              class="rounded-[28px] bg-white/92 p-5 text-left shadow-[0_18px_48px_rgba(24,36,54,0.08)] ring-1 ring-slate-200 transition hover:-translate-y-1 hover:ring-emerald-300"
              @click="selectHouse(house)"
            >
              <div class="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
                <div>
                  <p class="text-2xl font-semibold text-slate-900">{{ house.name || 'Hotel' }}</p>
                  <p class="mt-2 text-sm text-slate-600">{{ house.street }}, {{ house.city }}</p>
                  <p class="mt-3 text-sm leading-6 text-slate-600">{{ house.description || 'No description available.' }}</p>
                </div>
                <div class="flex flex-col justify-between gap-4 rounded-[22px] bg-emerald-50/70 p-4 ring-1 ring-emerald-100">
                  <div>
                    <p class="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-800">Starting price</p>
                    <p class="mt-2 text-3xl font-semibold text-slate-900">
                      {{ house.startingPrice ? `${house.startingPrice} EUR` : 'On request' }}
                    </p>
                  </div>
                  <p class="text-sm font-semibold text-emerald-900">View available rooms →</p>
                </div>
              </div>
            </button>
          </div>
        </div>

        <div class="mt-6 flex flex-col gap-4 md:flex-row md:justify-between">
          <KioskButton variant="ghost" @click="goBack">Back</KioskButton>
        </div>
      </section>
    </div>
  </div>
</template>
