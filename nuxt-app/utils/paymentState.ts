import type { PaymentSnapshot } from '~~/types/kiosk'

const PAYMENT_STATE_KEY = 'PAYMENT_STATE'
const PAYMENT_MESSAGE_KEY = 'PAYMENT_MESSAGE'
const PAYMENT_RESERVATION_ID_KEY = 'PAYMENT_RESERVATION_ID'
const PAYMENT_ALREADY_DONE_KEY = 'PAYMENT_ALREADY_DONE'
const PAYMENT_PROCESSING_KEY = 'IS_PAYMENT_PROCESSING'
const PAYMENT_SNAPSHOT_KEY = 'PAYMENT_SNAPSHOT'

export const setPaymentState = ({
  state,
  message,
  reservationId,
  alreadyDone,
  isProcessing,
}: {
  state: 'SUCCESS' | 'PROCESSING' | 'ERROR'
  message: string
  reservationId: string
  alreadyDone?: boolean
  isProcessing?: boolean
}) => {
  if (!import.meta.client) return

  localStorage.setItem(PAYMENT_STATE_KEY, state)
  localStorage.setItem(PAYMENT_MESSAGE_KEY, message)
  localStorage.setItem(PAYMENT_RESERVATION_ID_KEY, reservationId)

  if (alreadyDone) {
    localStorage.setItem(PAYMENT_ALREADY_DONE_KEY, 'TRUE')
  }
  else {
    localStorage.removeItem(PAYMENT_ALREADY_DONE_KEY)
  }

  if (isProcessing) {
    localStorage.setItem(PAYMENT_PROCESSING_KEY, 'TRUE')
  }
  else {
    localStorage.removeItem(PAYMENT_PROCESSING_KEY)
  }
}

export const getStoredPaymentData = () => {
  if (!import.meta.client) {
    return {
      state: null,
      message: null,
      reservationId: null,
      alreadyDone: null,
      isProcessing: null,
    }
  }

  return {
    state: localStorage.getItem(PAYMENT_STATE_KEY),
    message: localStorage.getItem(PAYMENT_MESSAGE_KEY),
    reservationId: localStorage.getItem(PAYMENT_RESERVATION_ID_KEY),
    alreadyDone: localStorage.getItem(PAYMENT_ALREADY_DONE_KEY),
    isProcessing: localStorage.getItem(PAYMENT_PROCESSING_KEY),
  }
}

export const persistPaymentSnapshot = (snapshot: PaymentSnapshot) => {
  if (!import.meta.client) return
  localStorage.setItem(PAYMENT_SNAPSHOT_KEY, JSON.stringify(snapshot))
}

export const readPaymentSnapshot = (): PaymentSnapshot | null => {
  if (!import.meta.client) return null

  const raw = localStorage.getItem(PAYMENT_SNAPSHOT_KEY)
  if (!raw) return null

  try {
    return JSON.parse(raw) as PaymentSnapshot
  }
  catch {
    return null
  }
}

export const clearPaymentSnapshot = () => {
  if (!import.meta.client) return
  localStorage.removeItem(PAYMENT_SNAPSHOT_KEY)
}

export const clearPaymentState = () => {
  if (!import.meta.client) return
  localStorage.removeItem(PAYMENT_STATE_KEY)
  localStorage.removeItem(PAYMENT_MESSAGE_KEY)
  localStorage.removeItem(PAYMENT_RESERVATION_ID_KEY)
  localStorage.removeItem(PAYMENT_ALREADY_DONE_KEY)
  localStorage.removeItem(PAYMENT_PROCESSING_KEY)
}
