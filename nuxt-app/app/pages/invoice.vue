
<template>
  <div class="kiosk-page-shell">
    <div class="kiosk-page-stack">
      <ProgressStepper :steps="store.progressSteps" :current-index="store.getStepIndex(route.path)" />

      <div v-if="invoice" class="kiosk-scroll-region pr-1 kiosk-scrollbar">
        <InvoicePreview
          :customer="store.customerDetails"
          :invoice="invoice"
          :flow-label="flowLabel"
        />
      </div>

      <div class="kiosk-sticky-actions -mx-2 rounded-[26px] p-3 sm:mx-0 sm:rounded-[28px] sm:p-4">
        <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div class="flex flex-col gap-3 sm:flex-row">
            <KioskButton variant="ghost" block @click="goBack">Back</KioskButton>
            <KioskButton variant="primary" block @click="goForward">Continue</KioskButton>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { useKioskStore } from '~~/stores/kiosk'

definePageMeta({
  middleware: ['invoice-required'],
})

const store = useKioskStore()
const router = useRouter()
const route = useRoute()

const invoice = computed(() => store.invoice)
const flowLabel = computed(() => store.isRecoveryFlow ? store.recoveryLabel : store.reservationLabel)

if (!invoice.value) {
  await router.replace('/')
}

const goBack = async () => {
  if (store.isRecoveryFlow) {
    await router.push('/recovery')
    return
  }

  if (store.selectedReservationMethod === 'no_booking') {
    await router.push('/house')
    return
  }

  await router.push('/details')
}

const goForward = async () => {
  await router.push('/payment')
}
</script>
