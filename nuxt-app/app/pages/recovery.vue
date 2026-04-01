<script setup lang="ts">
import type { CustomerDetails, RecoveryLookupInput } from '~~/types/kiosk'
import { useKioskStore } from '~~/stores/kiosk'
import { emptyCustomerDetails, emptyRecoveryLookup } from '~~/utils/mockData'

definePageMeta({
  middleware: ['recovery-required'],
})

const store = useKioskStore()
const router = useRouter()
const route = useRoute()

const form = ref<RecoveryLookupInput>({ ...(store.recoveryLookup || emptyRecoveryLookup()) })
const errors = ref<Partial<Record<keyof RecoveryLookupInput, string>>>({})
const resultMessage = ref('')
const resultFound = ref<boolean | null>(null)
const loading = ref(false)

const validate = () => {
  const nextErrors: Partial<Record<keyof RecoveryLookupInput, string>> = {}
  if (!form.value.lastName.trim()) nextErrors.lastName = 'Last name is required.'
  if (!form.value.email.trim() && !form.value.phone.trim()) {
    nextErrors.email = 'Provide email or phone number.'
    nextErrors.phone = 'Provide email or phone number.'
  }
  errors.value = nextErrors
  return Object.keys(nextErrors).length === 0
}

const goBack = async () => {
  await router.push('/')
}

const handleLookup = async () => {
  if (!validate()) return

  loading.value = true
  store.updateRecoveryLookup(form.value)

  const result = await store.recoverReservation()
  loading.value = false
  if (!result) return
  resultFound.value = result.found
  resultMessage.value = result.message

  if (!result.found) return

  const mergedCustomer: CustomerDetails = {
    ...emptyCustomerDetails(),
    ...store.customerDetails,
    ...result.customer,
    address: store.customerDetails.address || '1200 Guest Avenue',
    city: store.customerDetails.city || 'San Diego',
    postalCode: store.customerDetails.postalCode || '92101',
    country: store.customerDetails.country || 'United States',
    dateOfBirth: store.customerDetails.dateOfBirth || '1990-01-01',
  }

  store.updateCustomerDetails(mergedCustomer)

  if (result.requiresPayment) {
    store.prepareRecoveryInvoice()
    await router.push('/invoice')
    return
  }

  store.prepareRecoveryInvoice()
  store.setDirectCompletion(result.existingPasscode || '000000')
  await router.push('/success')
}
</script>

<template>
  <div class="kiosk-page-shell">
    <div class="kiosk-page-stack">
      <ProgressStepper :steps="store.progressSteps" :current-index="store.getStepIndex(route.path)" />

      <section class="kiosk-fixed-panel kiosk-panel rounded-[32px] p-6 sm:rounded-[36px] sm:p-8 lg:p-10">
        <div class="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p class="text-sm uppercase tracking-[0.3em] text-amber-600">Recovery flow</p>
            <h1 class="mt-3 text-3xl font-semibold text-slate-900 sm:text-4xl lg:text-5xl">{{ store.recoveryLabel }}</h1>
            <p class="mt-3 text-lg text-slate-600">
              Provide identifying information so we can search for your reservation.
            </p>
          </div>
        </div>

        <div class="kiosk-scroll-region mt-8 pr-1 kiosk-scrollbar">
          <RecoveryForm v-model="form" :errors="errors" />
        </div>

        <div v-if="resultMessage" class="mt-6 rounded-3xl p-6 text-lg ring-1" :class="resultFound ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-rose-50 text-rose-700 ring-rose-200'">
          {{ resultMessage }}
        </div>

        <div
          v-if="store.apiError"
          class="mt-6 rounded-3xl bg-amber-50 p-5 text-base text-amber-800 ring-1 ring-amber-200"
        >
          {{ store.apiError }}
        </div>

        <div class="mt-8 flex flex-col gap-4 sm:mt-10 md:flex-row md:justify-between">
          <KioskButton variant="ghost" @click="goBack">Back</KioskButton>
          <KioskButton variant="primary" :disabled="loading || store.isRecoveringAccount" @click="handleLookup">
            {{ loading ? 'Searching account...' : 'Find account' }}
          </KioskButton>
        </div>
      </section>
    </div>
  </div>
</template>
