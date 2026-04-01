<script setup lang="ts">
import { postSaferPayToken } from '~~/services/api'

const router = useRouter()
const route = useRoute()

onMounted(async () => {
  const reservationId = `${Array.isArray(route.params.reservationId) ? route.params.reservationId[0] : route.params.reservationId || ''}`
  const token = `${route.query.id || ''}`

  if (reservationId && token) {
    try {
      await postSaferPayToken({ referenceNumber: reservationId, token })
    }
    catch {
    }
  }

  await router.replace(`/paymentProcess/SAFERPAY/${encodeURIComponent(reservationId)}?token=${encodeURIComponent(token)}`)
})
</script>

<template>
  <div class="kiosk-page-shell">
    <div class="kiosk-page-stack">
      <section class="rounded-[34px] bg-white p-10 text-center shadow-[0_20px_50px_rgba(15,23,42,0.08)] ring-1 ring-slate-200">
        <p class="text-sm uppercase tracking-[0.3em] text-slate-500">SaferPay</p>
        <h1 class="mt-4 text-4xl font-semibold text-slate-900">Returning to the kiosk</h1>
      </section>
    </div>
  </div>
</template>
