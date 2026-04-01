export function setPaymentState({
                                    state,
                                    message,
                                    reservationId,
                                    alreadyDone,
                                    isProcessing,
                                }: {
    state: 'SUCCESS' | 'PROCESSING' | 'ERROR';
    message: string;
    reservationId: string;
    alreadyDone?: boolean;
    isProcessing?: boolean;
}) {
    localStorage.setItem('PAYMENT_STATE', state)
    localStorage.setItem('PAYMENT_MESSAGE', message)
    localStorage.setItem('PAYMENT_RESERVATION_ID', reservationId)
    if (alreadyDone) localStorage.setItem('PAYMENT_ALREADY_DONE', 'TRUE')
    if (isProcessing) localStorage.setItem('IS_PAYMENT_PROCESSING', 'TRUE')
}

export function getStoredPaymentData() {
  return {
      state: localStorage.getItem('PAYMENT_STATE') || null,
      message: localStorage.getItem('PAYMENT_MESSAGE') || null,
      reservationId: localStorage.getItem('PAYMENT_RESERVATION_ID') || null,
      alreadyDone: localStorage.getItem('PAYMENT_ALREADY_DONE') || null,
      isProcessing: localStorage.getItem('IS_PAYMENT_PROCESSING') || null,
    }
}
