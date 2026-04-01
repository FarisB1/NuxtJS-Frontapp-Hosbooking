import { useKioskStore } from '~~/stores/kiosk'

export default defineNuxtRouteMiddleware(() => {
  const store = useKioskStore()

  if (!store.flowCompleted || !store.invoice || !store.existingBooking) {
    return navigateTo('/')
  }
})
