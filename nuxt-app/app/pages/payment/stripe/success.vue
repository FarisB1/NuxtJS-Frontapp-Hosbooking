<script setup lang="ts">
import { useKioskStore } from '~~/stores/kiosk'
import { generatePasscode } from '~~/utils/mockData'
import { clearPaymentSnapshot, clearPaymentState, readPaymentSnapshot } from '~~/utils/paymentState'

const store = useKioskStore()
const router = useRouter()
const route = useRoute()
const message = ref('Finalizing Stripe payment...')

onMounted(async () => {
  const snapshot = readPaymentSnapshot()
  const sessionId = `${route.query.session_id || ''}`

  if (!snapshot || !sessionId) {
    await router.replace('/payment')
    return
  }

  store.restorePaymentSnapshot(snapshot)

  try {
    const session = await $fetch<{
      paymentStatus: string
    }>('/api/stripe/checkout-session', {
      query: { sessionId },
    })

    if (session.paymentStatus !== 'paid') {
      message.value = 'Stripe payment is not marked as paid yet.'
      await router.replace('/payment')
      return
    }

    store.setPaymentCompletion('card', generatePasscode())
    clearPaymentSnapshot()
    clearPaymentState()
    await router.replace('/booking')
  }
  catch {
    message.value = 'Unable to verify Stripe payment.'
    await router.replace('/payment')
  }
})
</script>

<template>
  <div class="kiosk-page-shell">
    <div class="kiosk-page-stack">
      <section class="rounded-[34px] bg-white p-10 text-center shadow-[0_20px_50px_rgba(15,23,42,0.08)] ring-1 ring-slate-200">
        <p class="text-sm uppercase tracking-[0.3em] text-slate-500">Stripe</p>
        <h1 class="mt-4 text-4xl font-semibold text-slate-900">Completing payment</h1>
        <p class="mt-4 text-lg text-slate-600">{{ message }}</p>
      </section>
    </div>
  </div>
</template>
