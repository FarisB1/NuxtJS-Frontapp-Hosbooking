<script setup lang="ts">
import { normalizePaymentPasscode } from '~~/utils/apiAdapter'
import { useKioskStore } from '~~/stores/kiosk'
import { apiClient } from '~~/apiClient'
import { clearPaymentSnapshot, clearPaymentState, getStoredPaymentData, readPaymentSnapshot, setPaymentState } from '~~/utils/paymentState'

const store = useKioskStore()
const router = useRouter()
const route = useRoute()

const message = ref('Processing payment...')

const handleError = async (text: string) => {
  const reservationId = `${route.params.reservationId || ''}`
  setPaymentState({
    state: 'ERROR',
    message: text,
    reservationId,
  })
  message.value = text
  await router.replace('/payment')
}

onMounted(async () => {
  const provider = `${Array.isArray(route.params.provider) ? route.params.provider[0] : route.params.provider || ''}`.toUpperCase()
  const reservationId = `${Array.isArray(route.params.reservationId) ? route.params.reservationId[0] : route.params.reservationId || ''}`
  const snapshot = readPaymentSnapshot()
  const stored = getStoredPaymentData()

  if (!provider || !reservationId) {
    await handleError('Missing payment provider or reservation reference.')
    return
  }

  if (!snapshot) {
    await handleError('Payment session expired. Please restart the payment step.')
    return
  }

  store.restorePaymentSnapshot(snapshot)

  const canProcess = stored.isProcessing === 'TRUE'
    || (provider === 'STRIPE' && Boolean(route.query.payment_intent_client_secret))

  if (!canProcess && stored.alreadyDone !== 'TRUE') {
    await handleError('Payment was not initialized correctly.')
    return
  }

  const payload: Record<string, unknown> = {
    provider,
    reservationId,
  }

  if (provider === 'STRIPE') {
    payload.paymentIntent = route.query.payment_intent || ''
    payload.paymentIntentClientSecret = route.query.payment_intent_client_secret || ''
    payload.redirectStatus = route.query.redirect_status || ''
  }
  else if (provider === 'HOBEX') {
    payload.paymentIntent = route.query.id || ''
    payload.resourcePath = route.query.resourcePath || ''
  }
  else if (provider === 'SAFERPAY') {
    payload.token = route.query.token || ''
  }
  else if (provider === 'MOLLIE') {
    payload.status = route.query.status || ''
  }
  else if (provider === 'PAYPAL') {
    payload.orderID = route.query.id || ''
  }
  else {
    await handleError('Unsupported payment provider.')
    return
  }

  try {
    const response = await apiClient.processPayment(payload)
    store.setPaymentCompletion('card', normalizePaymentPasscode(response))
    setPaymentState({
      state: 'SUCCESS',
      message: `${(response as Record<string, unknown>).message || 'Payment completed successfully.'}`,
      reservationId,
      alreadyDone: true,
    })
    clearPaymentSnapshot()
    clearPaymentState()
    await router.replace('/booking')
  }
  catch (error) {
    await handleError(error instanceof Error ? error.message : 'Payment processing failed.')
  }
})
</script>

<template>
  <div class="kiosk-page-shell">
    <div class="kiosk-page-stack">
      <section class="rounded-[34px] bg-white p-10 text-center shadow-[0_20px_50px_rgba(15,23,42,0.08)] ring-1 ring-slate-200">
        <p class="text-sm uppercase tracking-[0.3em] text-slate-500">Payment processing</p>
        <h1 class="mt-4 text-4xl font-semibold text-slate-900">Finalizing your transaction</h1>
        <p class="mt-4 text-lg text-slate-600">{{ message }}</p>
      </section>
    </div>
  </div>
</template>
