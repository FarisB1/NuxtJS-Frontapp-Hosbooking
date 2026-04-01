<script setup lang="ts">
import type { ApiRecord } from '~~/apiClient'
import type { PaymentMethod } from '~~/types/kiosk'
import { useKioskStore } from '~~/stores/kiosk'
import {
  type HobexWidgetData,
  type PaymentProvider,
  type SaferPayWidgetData,
  type StripeWidgetData,
  getPaymentWidgetData,
} from '~~/services/api'
import { formatCurrency } from '~~/utils/mockData'
import { persistPaymentSnapshot, setPaymentState } from '~~/utils/paymentState'

definePageMeta({
  middleware: ['payment-required'],
})

const store = useKioskStore()
const router = useRouter()
const route = useRoute()

const selectedFallbackMethod = ref<PaymentMethod>('card')
const hydrated = ref(false)
const loading = ref(false)
const paymentError = ref('')
const stripeCheckoutError = ref('')
const stripeCheckoutLoading = ref(false)
const provider = ref<PaymentProvider | null>(null)
const widgetData = ref<HobexWidgetData | StripeWidgetData | SaferPayWidgetData | null>(null)
const splitPayments = ref<Array<{ percentage: string, amount: number }>>([])
const payingPercentage = ref('100')
const partPaymentInfo = ref('')

const reservation = computed<Record<string, any>>(() => {
  const rawDetail = store.existingBooking?.raw?.detail as ApiRecord | undefined
  const detailRecord = rawDetail?.detail as ApiRecord | undefined
  return (detailRecord?.reservation as Record<string, any>) || {}
})
const bookingDetail = computed<Record<string, any>>(() => {
  const rawDetail = store.existingBooking?.raw?.detail as ApiRecord | undefined
  return (rawDetail?.detail as Record<string, any>) || {}
})

const amount = computed<Record<string, any>>(() => (reservation.value.amount as Record<string, any>) || {})
const settings = computed<Record<string, any>>(() => (reservation.value.settings as Record<string, any>) || {})
const reservationId = computed(() => {
  const rawId = reservation.value.id || store.existingBooking?.reservationId || ''
  return typeof rawId === 'string' ? rawId : `${rawId || ''}`
})
const referenceNumber = computed(() => {
  const rawNumber = reservation.value.referenceNumber || store.existingBooking?.bookingId || ''
  return typeof rawNumber === 'string' ? rawNumber : `${rawNumber || ''}`
})

const parseAmount = (value: unknown) => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0
  if (typeof value === 'string') {
    const normalized = value.replace(/[^0-9.,-]/g, '').replace(',', '.')
    const parsed = Number.parseFloat(normalized)
    return Number.isFinite(parsed) ? parsed : 0
  }
  return 0
}

const totalAmount = computed(() => parseAmount(amount.value.total || store.invoice?.total))
const paidAmount = computed(() => parseAmount(amount.value.realPaid || amount.value.paid))
const dueAmount = computed(() => {
  const balance = parseAmount(amount.value.balance)
  if (balance > 0) return balance

  const derived = totalAmount.value - paidAmount.value
  return derived > 0 ? Number(derived.toFixed(2)) : store.invoice?.total || 0
})
const currencyCode = computed(() => `${settings.value.currency || 'EUR'}`.toLowerCase())

const providerLabel = computed(() => {
  switch (provider.value) {
    case 'HOBEX': return 'Hobex card checkout'
    case 'SAFERPAY': return 'SaferPay secure form'
    case 'STRIPE': return 'Stripe hosted payment'
    default: return 'Offline desk payment'
  }
})

const origin = computed(() => import.meta.client ? window.location.origin : '')

const hobexRedirectUrl = computed(() =>
  `${origin.value}/paymentProcess/HOBEX/${encodeURIComponent(referenceNumber.value)}`,
)

const stripeRedirectUrl = computed(() =>
  `${origin.value}/paymentProcess/STRIPE/${encodeURIComponent(referenceNumber.value)}`,
)

const canUseBackendPayment = computed(() => Boolean(reservationId.value && referenceNumber.value))
const onlinePaymentAllowed = computed(() => {
  if (!canUseBackendPayment.value) return false

  const haveOnlinePayment = Boolean(bookingDetail.value.haveOnlinePayment)
  const paymentPage = `${bookingDetail.value.paymentPage || ''}`

  return haveOnlinePayment && ['ALL_PAGE', 'ALL', 'ON_DETAIL_PAGE', 'ON_WALK_IN'].includes(paymentPage)
})
const useStripeFallback = computed(() =>
  store.selectedReservationMethod !== 'no_booking' && (!onlinePaymentAllowed.value || Boolean(paymentError.value)),
)
const useWalkInDirectCompletion = computed(() =>
  store.selectedReservationMethod === 'no_booking' && (!onlinePaymentAllowed.value || Boolean(paymentError.value)),
)
const fallbackReason = computed(() => {
  if (!canUseBackendPayment.value) {
    return 'HOSBooking did not provide an online payment session, so Stripe test checkout will be used instead.'
  }

  if (!onlinePaymentAllowed.value) {
    return 'Online payment is not enabled for this reservation by HOSBooking. Stripe test checkout will be used instead.'
  }

  return paymentError.value || 'Stripe test checkout is available as a fallback.'
})

const paymentChoices = computed(() =>
  splitPayments.value.length
    ? splitPayments.value
    : [{ percentage: '100', amount: dueAmount.value }],
)

const persistContext = () => {
  persistPaymentSnapshot(store.createPaymentSnapshot())
  setPaymentState({
    state: 'PROCESSING',
    message: 'Redirecting to payment...',
    reservationId: referenceNumber.value,
    isProcessing: true,
  })
}

const loadPaymentData = async (selectedPercentage = '100') => {
  if (!canUseBackendPayment.value || !onlinePaymentAllowed.value) return

  loading.value = true
  paymentError.value = ''

  try {
    const isCustom = selectedPercentage !== '100' ? 'YES' : 'NO'
    const result = await getPaymentWidgetData(reservationId.value, isCustom, selectedPercentage)

    if (!result.success || !result.data) {
      paymentError.value = result.message || 'Unable to prepare payment.'
      return
    }

    provider.value = result.data.provider
    widgetData.value = result.data.paymentData
    payingPercentage.value = selectedPercentage || `${result.data.payingPercentage || '100'}`
    partPaymentInfo.value = payingPercentage.value !== '100' ? result.data.partPaymentInfo || '' : ''

    splitPayments.value = result.data.splitPayments
      ? Object.values(result.data.splitPayments as Record<string, { percentage: string | number, amount: number }>)
          .map(item => ({ percentage: `${item.percentage}`, amount: item.amount }))
      : []

    persistContext()
  }
  finally {
    loading.value = false
  }
}

const retry = async () => {
  await loadPaymentData(payingPercentage.value)
}

const goBack = async () => {
  await router.push('/invoice')
}

const completeOfflinePayment = async () => {
  const method = selectedFallbackMethod.value
  const success = await store.completePayment(method)
  if (success) {
    await router.push('/booking')
  }
}

const completeWalkInWithoutOnlinePayment = async () => {
  store.setDirectCompletion(referenceNumber.value || reservationId.value || 'walkin')
  await router.push('/booking')
}

const startStripeCheckout = async () => {
  stripeCheckoutLoading.value = true
  stripeCheckoutError.value = ''

  try {
    persistContext()

    const response = await $fetch<{ id: string, url: string | null }>('/api/stripe/create-checkout-session', {
      method: 'POST',
      body: {
        amount: dueAmount.value || store.invoice?.total || 0,
        currency: currencyCode.value,
        referenceNumber: referenceNumber.value || store.invoice?.invoiceNumber || 'kiosk-test',
        reservationId: reservationId.value || referenceNumber.value || 'kiosk-test',
      },
    })

    if (!response.url) {
      stripeCheckoutError.value = 'Stripe checkout URL was not returned.'
      return
    }

    window.location.assign(response.url)
  }
  catch (error) {
    stripeCheckoutError.value = error instanceof Error ? error.message : 'Unable to start Stripe checkout.'
  }
  finally {
    stripeCheckoutLoading.value = false
  }
}

onMounted(async () => {
  hydrated.value = true
  if (canUseBackendPayment.value && onlinePaymentAllowed.value) {
    await loadPaymentData()
  }
})

watch(payingPercentage, async (value, oldValue) => {
  if (!canUseBackendPayment.value || !onlinePaymentAllowed.value || value === oldValue) return
  await loadPaymentData(value)
})
</script>

<template>
  <div class="kiosk-page-shell">
    <div class="kiosk-page-stack">
      <ProgressStepper :steps="store.progressSteps" :current-index="store.getStepIndex(route.path)" />

      <section class="grid gap-4 xl:grid-cols-[0.92fr_1.08fr] xl:gap-6">
        <aside class="kiosk-fixed-panel rounded-[34px] bg-[linear-gradient(145deg,#10261f,#163a31_52%,#1f5a4d)] p-6 text-white shadow-[0_32px_80px_rgba(15,23,42,0.22)] sm:p-8">
          <p class="text-sm uppercase tracking-[0.3em] text-emerald-100/80">Payment</p>
          <h1 class="mt-4 text-3xl font-semibold sm:text-5xl">Settle the stay with live provider data.</h1>
          <p class="mt-4 max-w-xl text-lg leading-8 text-emerald-50/85">
            This screen now uses the HOSBooking payment API, including provider setup, split-payment options, and redirect processing.
          </p>

          <div class="mt-8 grid gap-3 sm:grid-cols-2">
            <div class="rounded-[24px] bg-white/10 p-4 ring-1 ring-white/10">
              <p class="text-xs uppercase tracking-[0.22em] text-emerald-100">Amount due</p>
              <p class="mt-2 text-3xl font-semibold text-white">{{ formatCurrency(dueAmount) }}</p>
            </div>
            <div class="rounded-[24px] bg-white/10 p-4 ring-1 ring-white/10">
              <p class="text-xs uppercase tracking-[0.22em] text-emerald-100">Provider</p>
              <p class="mt-2 text-2xl font-semibold text-white">{{ providerLabel }}</p>
            </div>
            <div class="rounded-[24px] bg-white/10 p-4 ring-1 ring-white/10">
              <p class="text-xs uppercase tracking-[0.22em] text-emerald-100">Reference</p>
              <p class="mt-2 break-all text-lg font-semibold text-white">{{ referenceNumber || store.invoice?.invoiceNumber }}</p>
            </div>
            <div class="rounded-[24px] bg-white/10 p-4 ring-1 ring-white/10">
              <p class="text-xs uppercase tracking-[0.22em] text-emerald-100">Paid so far</p>
              <p class="mt-2 text-2xl font-semibold text-white">{{ formatCurrency(paidAmount) }}</p>
            </div>
          </div>

          <div v-if="hydrated && paymentChoices.length > 1" class="mt-6 rounded-[28px] bg-white/10 p-5 ring-1 ring-white/10">
            <p class="text-sm uppercase tracking-[0.24em] text-emerald-100">Payment options</p>
            <div class="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                v-for="choice in paymentChoices"
                :key="choice.percentage"
                type="button"
                class="rounded-[20px] border px-4 py-4 text-left transition"
                :class="payingPercentage === choice.percentage ? 'border-white bg-white text-slate-900' : 'border-white/20 bg-white/5 text-white hover:bg-white/10'"
                @click="payingPercentage = choice.percentage"
              >
                <p class="text-lg font-semibold">{{ choice.percentage }}%</p>
                <p class="mt-1 text-sm opacity-80">{{ formatCurrency(choice.amount) }}</p>
              </button>
            </div>
            <p v-if="partPaymentInfo" class="mt-4 text-sm leading-6 text-emerald-50/85">{{ partPaymentInfo }}</p>
          </div>

          <div class="mt-6 flex flex-col gap-3 sm:flex-row">
            <KioskButton variant="ghost" @click="goBack">Back</KioskButton>
            <KioskButton v-if="paymentError" variant="primary" @click="retry">Retry payment setup</KioskButton>
          </div>
        </aside>

        <section class="kiosk-fixed-panel kiosk-panel rounded-[34px] p-6 sm:p-8">
          <div class="kiosk-scroll-region pr-1 kiosk-scrollbar">
            <p class="text-sm uppercase tracking-[0.28em] text-slate-500">Checkout interface</p>

            <div v-if="!hydrated" class="mt-6 rounded-[28px] bg-slate-50 p-6 ring-1 ring-slate-200">
              <p class="text-lg font-semibold text-slate-900">Preparing secure checkout...</p>
              <p class="mt-2 text-sm text-slate-600">Loading client payment context.</p>
            </div>

            <div v-else-if="loading" class="mt-6 rounded-[28px] bg-slate-50 p-6 ring-1 ring-slate-200">
              <p class="text-lg font-semibold text-slate-900">Preparing payment session...</p>
              <p class="mt-2 text-sm text-slate-600">Fetching provider configuration from HOSBooking.</p>
            </div>

            <div v-else-if="onlinePaymentAllowed && !paymentError && provider === 'HOBEX' && widgetData" class="mt-6 space-y-4">
              <div class="rounded-[24px] bg-blue-50 p-5 ring-1 ring-blue-100">
                <p class="text-sm font-semibold text-slate-900">Card checkout</p>
                <p class="mt-2 text-sm leading-6 text-slate-600">
                  The live Hobex widget is embedded below and will redirect back to the kiosk after payment authorization.
                </p>
              </div>
              <ClientOnly>
                <HobexWidget
                  :widget-url="(widgetData as HobexWidgetData).widgetUrl"
                  :brands="(widgetData as HobexWidgetData).brands"
                  :redirect-url="hobexRedirectUrl"
                />
              </ClientOnly>
            </div>

            <div v-else-if="onlinePaymentAllowed && !paymentError && provider === 'SAFERPAY' && widgetData" class="mt-6 space-y-4">
              <div class="rounded-[24px] bg-sky-50 p-5 ring-1 ring-sky-100">
                <p class="text-sm font-semibold text-slate-900">Secure hosted form</p>
                <p class="mt-2 text-sm leading-6 text-slate-600">
                  SaferPay loads in an embedded secure frame and returns to the kiosk when the provider finishes the charge.
                </p>
              </div>
              <ClientOnly>
                <SaferPayWidget :url="(widgetData as SaferPayWidgetData).url" />
              </ClientOnly>
            </div>

            <div v-else-if="onlinePaymentAllowed && !paymentError && provider === 'STRIPE' && widgetData" class="mt-6 space-y-4">
              <div class="rounded-[24px] bg-violet-50 p-5 ring-1 ring-violet-100">
                <p class="text-sm font-semibold text-slate-900">Stripe payment</p>
                <p class="mt-2 text-sm leading-6 text-slate-600">
                  Complete the payment below. Stripe will return to the kiosk automatically after authorization.
                </p>
              </div>
              <ClientOnly>
                <StripeWidget
                  :client-secret="(widgetData as StripeWidgetData).id"
                  :publishable-key="(widgetData as StripeWidgetData).publishableKey"
                  :redirect-url="stripeRedirectUrl"
                  :reservation-id="referenceNumber"
                />
              </ClientOnly>
            </div>

            <div v-else-if="useWalkInDirectCompletion" class="mt-6 space-y-4">
              <div class="rounded-[28px] bg-[linear-gradient(145deg,#ecfdf5,#ffffff)] p-6 ring-1 ring-emerald-100">
                <p class="text-sm uppercase tracking-[0.24em] text-emerald-700">Walk-in completion</p>
                <h2 class="mt-3 text-2xl font-semibold text-slate-900">Complete without external payment</h2>
                <p class="mt-3 text-base leading-7 text-slate-600">
                  This walk-in reservation can be completed directly, matching the website flow when no online payment widget is available.
                </p>
              </div>

              <div class="rounded-[28px] bg-white p-6 ring-1 ring-slate-200">
                <div class="grid gap-4 sm:grid-cols-3">
                  <div class="rounded-[20px] bg-slate-50 p-4">
                    <p class="text-xs uppercase tracking-[0.2em] text-slate-500">Amount</p>
                    <p class="mt-2 text-2xl font-semibold text-slate-900">{{ formatCurrency(dueAmount) }}</p>
                  </div>
                  <div class="rounded-[20px] bg-slate-50 p-4">
                    <p class="text-xs uppercase tracking-[0.2em] text-slate-500">Reference</p>
                    <p class="mt-2 break-all text-lg font-semibold text-slate-900">{{ referenceNumber }}</p>
                  </div>
                  <div class="rounded-[20px] bg-slate-50 p-4">
                    <p class="text-xs uppercase tracking-[0.2em] text-slate-500">Mode</p>
                    <p class="mt-2 text-lg font-semibold text-slate-900">Direct walk-in</p>
                  </div>
                </div>

                <p class="mt-5 text-sm leading-6 text-slate-600">
                  The reservation has already been created in HOSBooking. You can complete the kiosk flow now and continue to the booking details page.
                </p>
              </div>

              <KioskButton variant="primary" @click="completeWalkInWithoutOnlinePayment">
                Complete walk-in reservation
              </KioskButton>
            </div>

            <div v-else-if="useStripeFallback" class="mt-6 space-y-4">
              <div class="rounded-[28px] bg-[linear-gradient(145deg,#fff7ed,#ffffff)] p-6 ring-1 ring-orange-100">
                <p class="text-sm uppercase tracking-[0.24em] text-orange-600">Stripe test mode</p>
                <h2 class="mt-3 text-2xl font-semibold text-slate-900">Hosted Stripe checkout</h2>
                <p class="mt-3 text-base leading-7 text-slate-600">
                  {{ fallbackReason }}
                </p>
              </div>

              <div class="rounded-[28px] bg-white p-6 ring-1 ring-slate-200">
                <div class="grid gap-4 sm:grid-cols-3">
                  <div class="rounded-[20px] bg-slate-50 p-4">
                    <p class="text-xs uppercase tracking-[0.2em] text-slate-500">Amount</p>
                    <p class="mt-2 text-2xl font-semibold text-slate-900">{{ formatCurrency(dueAmount) }}</p>
                  </div>
                  <div class="rounded-[20px] bg-slate-50 p-4">
                    <p class="text-xs uppercase tracking-[0.2em] text-slate-500">Currency</p>
                    <p class="mt-2 text-2xl font-semibold text-slate-900">{{ currencyCode.toUpperCase() }}</p>
                  </div>
                  <div class="rounded-[20px] bg-slate-50 p-4">
                    <p class="text-xs uppercase tracking-[0.2em] text-slate-500">Reference</p>
                    <p class="mt-2 break-all text-lg font-semibold text-slate-900">{{ referenceNumber || store.invoice?.invoiceNumber }}</p>
                  </div>
                </div>

                <p class="mt-5 text-sm leading-6 text-slate-600">
                  This uses a Stripe-hosted checkout session created by the Nuxt server, so you can test card payments even when the HOSBooking payment API is disabled for the reservation.
                </p>
              </div>

              <div
                v-if="stripeCheckoutError"
                class="rounded-[22px] bg-rose-50 p-4 text-sm text-rose-700 ring-1 ring-rose-200"
              >
                {{ stripeCheckoutError }}
              </div>

              <KioskButton variant="primary" :disabled="stripeCheckoutLoading" @click="startStripeCheckout">
                {{ stripeCheckoutLoading ? 'Opening Stripe checkout...' : 'Pay with Stripe test checkout' }}
              </KioskButton>
            </div>
          </div>
        </section>
      </section>
    </div>
  </div>
</template>
