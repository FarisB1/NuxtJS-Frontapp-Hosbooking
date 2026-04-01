import { useKioskStore } from '~~/stores/kiosk'

export default defineNuxtRouteMiddleware(() => {
  const store = useKioskStore()
  const hasStandardFlow = store.selectedReservationMethod && store.customerDetails.firstName
  const hasRecoveryFlow = store.recoveryMode && store.recoveryLookup.lastName

  if (!hasStandardFlow && !hasRecoveryFlow) {
    return navigateTo('/')
  }
})
