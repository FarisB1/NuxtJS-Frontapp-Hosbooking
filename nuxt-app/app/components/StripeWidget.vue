<script setup lang="ts">
import { loadStripe, type Stripe, type StripeElements } from '@stripe/stripe-js'

const props = defineProps<{
  clientSecret: string
  publishableKey: string
  redirectUrl: string
  reservationId: string
}>()

const paymentElementContainer = ref<HTMLDivElement | null>(null)
const emailElementContainer = ref<HTMLDivElement | null>(null)

const ready = ref(false)
const processing = ref(false)
const errorMessage = ref('')

let stripe: Stripe | null = null
let elements: StripeElements | null = null
let paymentElement: ReturnType<StripeElements['create']> | null = null
let emailElement: ReturnType<StripeElements['create']> | null = null

const mountStripe = async () => {
  if (!import.meta.client || !paymentElementContainer.value || !emailElementContainer.value) return

  stripe = await loadStripe(props.publishableKey)
  if (!stripe) {
    errorMessage.value = 'Stripe could not be initialized.'
    return
  }

  elements = stripe.elements({
    clientSecret: props.clientSecret,
    appearance: { theme: 'flat' },
    locale: 'auto',
  })

  emailElement = elements.create('linkAuthentication')
  emailElement.mount(emailElementContainer.value)

  paymentElement = elements.create('payment', { layout: 'tabs' })
  paymentElement.mount(paymentElementContainer.value)

  ready.value = true
}

const handleSubmit = async () => {
  if (!stripe || !elements || processing.value) return

  processing.value = true
  errorMessage.value = ''

  localStorage.setItem('IS_PAYMENT_PROCESSING', 'TRUE')
  localStorage.setItem('PAYMENT_RESERVATION_ID', props.reservationId)
  localStorage.removeItem('PAYMENT_ALREADY_DONE')

  const { error } = await stripe.confirmPayment({
    elements,
    confirmParams: { return_url: props.redirectUrl },
  })

  if (error) {
    errorMessage.value = error.message || 'An unexpected payment error occurred.'
    processing.value = false
    return
  }
}

onMounted(() => {
  void mountStripe()
})

onBeforeUnmount(() => {
  paymentElement?.destroy()
  emailElement?.destroy()
})
</script>

<template>
  <div class="rounded-[30px] bg-white p-5 shadow-[0_18px_44px_rgba(15,23,42,0.08)] ring-1 ring-slate-200 sm:p-6">
    <div class="space-y-4">
      <div ref="emailElementContainer" />
      <div ref="paymentElementContainer" />

      <button
        type="button"
        class="w-full rounded-[20px] bg-slate-900 px-5 py-4 text-lg font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        :disabled="!ready || processing"
        @click="handleSubmit"
      >
        {{ processing ? 'Processing payment...' : 'Pay now' }}
      </button>

      <p v-if="errorMessage" class="rounded-[18px] bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-rose-200">
        {{ errorMessage }}
      </p>
    </div>
  </div>
</template>
