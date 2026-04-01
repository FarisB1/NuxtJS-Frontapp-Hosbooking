<script setup lang="ts">
import { useKioskStore } from '~~/stores/kiosk'
import { readPaymentSnapshot } from '~~/utils/paymentState'

const store = useKioskStore()
const router = useRouter()

onMounted(async () => {
  const snapshot = readPaymentSnapshot()
  if (snapshot) {
    store.restorePaymentSnapshot(snapshot)
  }

  await router.replace('/payment')
})
</script>

<template>
  <div class="kiosk-page-shell">
    <div class="kiosk-page-stack">
      <section class="rounded-[34px] bg-white p-10 text-center shadow-[0_20px_50px_rgba(15,23,42,0.08)] ring-1 ring-slate-200">
        <p class="text-sm uppercase tracking-[0.3em] text-slate-500">Stripe</p>
        <h1 class="mt-4 text-4xl font-semibold text-slate-900">Returning to payment</h1>
      </section>
    </div>
  </div>
</template>
