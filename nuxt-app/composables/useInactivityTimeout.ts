import { useKioskStore } from '~~/stores/kiosk'

const RESET_AFTER_MS = 90_000
const WARNING_WINDOW_MS = 15_000

export const useInactivityTimeout = () => {
  const store = useKioskStore()
  const router = useRouter()
  const route = useRoute()

  const showWarning = ref(false)
  const remainingSeconds = ref(Math.ceil(WARNING_WINDOW_MS / 1000))

  let warningTimer: ReturnType<typeof setTimeout> | null = null
  let resetTimer: ReturnType<typeof setTimeout> | null = null
  let countdownTimer: ReturnType<typeof setInterval> | null = null

  const stopTimers = () => {
    if (warningTimer) clearTimeout(warningTimer)
    if (resetTimer) clearTimeout(resetTimer)
    if (countdownTimer) clearInterval(countdownTimer)
    warningTimer = null
    resetTimer = null
    countdownTimer = null
  }

  const forceReset = async () => {
    stopTimers()
    showWarning.value = false
    store.resetAll()

    if (route.path !== '/') {
      await router.push('/')
    }
  }

  const beginCountdown = () => {
    remainingSeconds.value = Math.ceil(WARNING_WINDOW_MS / 1000)
    countdownTimer = setInterval(() => {
      remainingSeconds.value = Math.max(0, remainingSeconds.value - 1)
    }, 1000)
  }

  const armTimers = () => {
    stopTimers()
    showWarning.value = false

    warningTimer = setTimeout(() => {
      showWarning.value = true
      beginCountdown()
    }, RESET_AFTER_MS - WARNING_WINDOW_MS)

    resetTimer = setTimeout(() => {
      void forceReset()
    }, RESET_AFTER_MS)
  }

  const resetTimeout = () => {
    armTimers()
  }

  onMounted(() => {
    if (!import.meta.client) {
      return
    }

    const events = ['pointerdown', 'pointermove', 'touchstart', 'keydown', 'click']
    const handleActivity = () => resetTimeout()

    events.forEach(eventName => window.addEventListener(eventName, handleActivity, { passive: true }))
    armTimers()

    onBeforeUnmount(() => {
      events.forEach(eventName => window.removeEventListener(eventName, handleActivity))
      stopTimers()
    })
  })

  return {
    showWarning,
    remainingSeconds,
    resetTimeout,
    forceReset,
  }
}
