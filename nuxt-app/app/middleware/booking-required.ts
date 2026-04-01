import { useKioskStore } from '~~/stores/kiosk'

export default defineNuxtRouteMiddleware(() => {
  const store = useKioskStore()

  if (store.selectedReservationMethod !== 'online' || !store.existingBooking) {
    return navigateTo('/')
  }
})
