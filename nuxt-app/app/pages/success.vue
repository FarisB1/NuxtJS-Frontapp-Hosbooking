<script setup lang="ts">
import { useKioskStore } from '~~/stores/kiosk'
import { downloadInvoicePdf, downloadPasscodePdf } from '~~/utils/pdf'

definePageMeta({
  middleware: ['success-required'],
})

const store = useKioskStore()
const router = useRouter()
const route = useRoute()
const countdown = ref(20)

let timer: ReturnType<typeof setInterval> | null = null

const finishFlow = async () => {
  if (timer) clearInterval(timer)
  store.resetAll()
  await router.push('/')
}

const downloadInvoice = () => {
  if (!store.invoice) return
  const flowLabel = store.isRecoveryFlow ? store.recoveryLabel : store.reservationLabel
  downloadInvoicePdf(store.customerDetails, store.invoice, flowLabel)
}

const downloadPasscode = () => {
  if (!store.invoice) return
  downloadPasscodePdf({
    customer: store.customerDetails,
    invoice: store.invoice,
    passcode: store.passcode,
    paymentMethod: store.paymentMethod,
  })
}

onMounted(() => {
  timer = setInterval(() => {
    countdown.value -= 1
    if (countdown.value <= 0) {
      void finishFlow()
    }
  }, 1000)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <div class="kiosk-page-shell">
    <div class="kiosk-page-stack">
      <ProgressStepper :steps="store.progressSteps" :current-index="store.getStepIndex(route.path)" />

      <section class="rounded-[28px] border border-emerald-200 bg-emerald-50 p-5 sm:rounded-[38px] sm:p-8 lg:p-10">
        <p class="text-sm uppercase tracking-[0.32em] text-emerald-700">Completed</p>
        <h1 class="mt-4 text-4xl font-semibold text-slate-900 sm:text-5xl">Check-in successful</h1>
        <p class="mt-4 text-base leading-7 text-emerald-700 sm:text-xl">Returning home in {{ countdown }} seconds.</p>
      </section>

      <div v-if="store.invoice" class="kiosk-scroll-region pr-1 kiosk-scrollbar">
        <PasscodeDisplay
          :passcode="store.passcode"
          :invoice="store.invoice"
          :payment-method="store.paymentMethod"
        />
      </div>

      <div class="kiosk-sticky-actions -mx-2 rounded-[26px] p-3 sm:mx-0 sm:rounded-[28px] sm:p-4">
        <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div class="flex flex-col gap-3 sm:flex-row">
            <KioskButton variant="ghost" block @click="downloadInvoice">Invoice PDF</KioskButton>
            <KioskButton variant="ghost" block @click="downloadPasscode">Passcode PDF</KioskButton>
          </div>
          <KioskButton variant="primary" block @click="finishFlow">Finish</KioskButton>
        </div>
      </div>
    </div>
  </div>
</template>
