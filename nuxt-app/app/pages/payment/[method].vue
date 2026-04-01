<script setup lang="ts">
import type { PaymentMethod } from '~~/types/kiosk'
import { useKioskStore } from '~~/stores/kiosk'
import { formatCurrency } from '~~/utils/mockData'

definePageMeta({
  middleware: ['payment-required'],
  validate: (route) => {
    const rawMethod = Array.isArray(route.params.method) ? route.params.method[0] : route.params.method
    return rawMethod === 'card' || rawMethod === 'cash' || rawMethod === 'mobile'
  },
})

const store = useKioskStore()
const router = useRouter()
const route = useRoute()
const processing = ref(false)

const terminalContent: Record<Exclude<PaymentMethod, 'waived'>, {
  eyebrow: string
  title: string
  description: string
  instructions: string[]
  accent: string
  actionLabel: string
}> = {
  card: {
    eyebrow: 'Card terminal',
    title: 'Insert, tap, or swipe your card',
    description: 'This is a kiosk-safe mock card terminal with oversized prompts for portrait use.',
    instructions: ['Tap card on reader', 'Keep card near terminal', 'Wait for approval'],
    accent: 'from-blue-600 to-cyan-500',
    actionLabel: 'Simulate card tap',
  },
  cash: {
    eyebrow: 'Cash handoff',
    title: 'Prepare cash for the desk drawer',
    description: 'This dummy screen simulates a staffed cash collection handoff from the kiosk flow.',
    instructions: ['Count exact amount', 'Hand cash to staff', 'Collect printed receipt'],
    accent: 'from-sky-600 to-blue-500',
    actionLabel: 'Confirm cash received',
  },
  mobile: {
    eyebrow: 'Mobile wallet',
    title: 'Hold your phone near the reader',
    description: 'This placeholder flow simulates Apple Pay, Google Pay, or another wallet transaction.',
    instructions: ['Unlock phone', 'Hold near reader', 'Wait for wallet confirmation'],
    accent: 'from-cyan-500 to-blue-600',
    actionLabel: 'Simulate wallet tap',
  },
}

const method = computed<Exclude<PaymentMethod, 'waived'> | null>(() => {
  const rawMethod = Array.isArray(route.params.method) ? route.params.method[0] : route.params.method
  if (!rawMethod || rawMethod === 'waived' || !(rawMethod in terminalContent)) {
    return null
  }

  return rawMethod as Exclude<PaymentMethod, 'waived'>
})

const selectedTerminal = computed(() => method.value ? terminalContent[method.value] : null)

const goBack = async () => {
  await router.push('/payment')
}

const completePayment = async () => {
  if (processing.value || !method.value || !store.invoice) return

  processing.value = true
  const wasSuccessful = await store.completePayment(method.value)
  processing.value = false
  if (wasSuccessful) {
    await router.push('/success')
  }
}
</script>

<template>
  <div class="kiosk-page-shell">
    <div class="kiosk-page-stack">
      <ProgressStepper :steps="store.progressSteps" :current-index="store.getStepIndex(route.path)" />

      <section v-if="store.invoice && selectedTerminal" class="grid min-h-0 flex-1 gap-4 xl:grid-cols-[1.1fr_0.9fr] xl:gap-6">
        <div :class="`kiosk-fixed-panel rounded-[34px] bg-gradient-to-br ${selectedTerminal.accent} p-6 text-white shadow-[0_30px_80px_rgba(37,99,235,0.24)] sm:p-8`">
          <p class="text-sm uppercase tracking-[0.3em] text-blue-100">{{ selectedTerminal.eyebrow }}</p>
          <h1 class="mt-4 text-3xl font-semibold sm:text-5xl">{{ selectedTerminal.title }}</h1>
          <p class="mt-4 max-w-xl text-lg leading-8 text-blue-50">{{ selectedTerminal.description }}</p>

          <div class="mt-6 grid flex-1 gap-4 md:grid-cols-3 xl:grid-cols-1">
            <div
              v-for="(instruction, index) in selectedTerminal.instructions"
              :key="instruction"
              class="rounded-[28px] bg-white/18 p-5 backdrop-blur-sm"
            >
              <p class="text-sm uppercase tracking-[0.24em] text-blue-100">Step {{ index + 1 }}</p>
              <p class="mt-3 text-2xl font-semibold">{{ instruction }}</p>
            </div>
          </div>

          <div class="mt-6 rounded-[28px] border border-white/20 bg-slate-950/18 p-5">
            <p class="text-sm uppercase tracking-[0.24em] text-blue-100">Status</p>
            <p class="mt-3 text-2xl font-semibold">{{ processing ? 'Authorizing payment...' : 'Ready for payment' }}</p>
            <p class="mt-2 text-base text-blue-50">
              {{ processing ? 'Please keep the kiosk active while the dummy transaction completes.' : 'This is a placeholder payment terminal screen for the selected option.' }}
            </p>

            <button
              type="button"
              class="mt-5 w-full rounded-[24px] bg-white px-5 py-4 text-lg font-semibold text-slate-900 transition hover:bg-blue-50 focus:outline-none focus:ring-4 focus:ring-white/40 disabled:cursor-not-allowed disabled:opacity-60"
              :disabled="processing"
              @click="completePayment"
            >
              {{ processing ? 'Processing dummy payment...' : selectedTerminal.actionLabel }}
            </button>
          </div>

          <div
            v-if="store.apiError"
            class="mt-6 rounded-[28px] bg-amber-50 p-5 text-base text-amber-900 ring-1 ring-amber-200"
          >
            {{ store.apiError }}
          </div>
        </div>

        <aside class="kiosk-fixed-panel kiosk-panel rounded-[34px] p-6 sm:p-8">
          <div class="kiosk-scroll-region pr-1 kiosk-scrollbar">
            <p class="text-sm uppercase tracking-[0.28em] text-slate-500">Payment summary</p>
            <p class="mt-4 text-5xl font-semibold text-slate-900">{{ formatCurrency(store.invoice.total) }}</p>
            <p class="mt-3 text-lg text-slate-600">Invoice {{ store.invoice.invoiceNumber }}</p>

            <div class="mt-6 rounded-[28px] bg-blue-50 p-5 ring-1 ring-blue-100">
              <p class="text-sm uppercase tracking-[0.24em] text-slate-500">Selected method</p>
              <p class="mt-3 text-2xl font-semibold text-slate-900">{{ method?.toUpperCase() }}</p>
            </div>

            <div class="mt-6 space-y-3">
              <div
                v-for="item in store.invoice.items"
                :key="item.id"
                class="rounded-[24px] bg-white p-4 ring-1 ring-slate-100"
              >
                <p class="text-lg font-semibold text-slate-900">{{ item.name }}</p>
                <p class="mt-1 text-sm text-slate-500">{{ item.description }}</p>
                <div class="mt-3 flex items-center justify-between text-base text-slate-600">
                  <span>{{ item.quantity }} x {{ formatCurrency(item.unitPrice) }}</span>
                  <span class="font-semibold text-slate-900">{{ formatCurrency(item.quantity * item.unitPrice) }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-6 flex flex-col gap-4">
            <KioskButton variant="ghost" @click="goBack">Back to methods</KioskButton>
            <KioskButton variant="primary" :disabled="processing" @click="completePayment">
              {{ processing ? 'Processing...' : selectedTerminal.actionLabel }}
            </KioskButton>
          </div>
        </aside>
      </section>
    </div>
  </div>
</template>
