import { apiPost } from './client'
import type { ApiResult, ApiResultWithIndex, ReservationCustomer } from './types'

export interface SaveCustomerRequest {
  reservationId: string
  page: SaveCustomerPage
  customer: CustomerInput
}

export interface CustomerInput {
  title: string
  company: string
  firstName: string
  lastName: string
  name: string
  email: string
  dialCode: string
  contactNumber: string
  street: string
  city: string
  postalCode: string
  country: string
  countryName: string
  state: string
  province: string
  type: number
}

export type SaveCustomerPage = 'BOOKING_DETAIL' | 'WALK_IN' | 'BOOKING'

export interface SaveCustomerResponse {
  error: boolean
  message: string
  errorIndex: number | null
  customer: ReservationCustomer
}

export interface CancelBookingRequest {
  reservationId: string
}

export interface CancelBookingResponse {
  error: boolean
  message: string
}

export interface ConfirmBookingRequest {
  reservationId: string
  note: string
  agree: '1' | '0'
}

export interface ConfirmBookingResponse {
  error: boolean
  message: string
  finish: boolean
}

export const saveWalkInCustomer = async (
  request: SaveCustomerRequest,
): Promise<ApiResultWithIndex<ReservationCustomer>> => {
  try {
    const response = await apiPost<SaveCustomerResponse>('frontApp/saveCustomer', request)
    const { error, message, customer, errorIndex } = response

    if (error || !customer) {
      return {
        success: false,
        message: message || 'Failed to save customer',
        errorIndex:
          typeof errorIndex === 'string'
            ? errorIndex
            : typeof errorIndex === 'number'
              ? `${errorIndex}`
              : undefined,
      }
    }

    return { success: true, data: customer }
  }
  catch {
    return {
      success: false,
      message: 'Network or server error while saving customer',
      errorIndex: undefined,
    }
  }
}

export const cancelBooking = async (
  reservationId: string,
): Promise<ApiResult<void>> => {
  try {
    const response = await apiPost<CancelBookingResponse>('frontApp/cancelBooking', { reservationId })
    if (response.error) {
      return { success: false, message: response.message || 'Failed to cancel booking' }
    }
    return { success: true, data: undefined }
  }
  catch {
    return { success: false, message: 'Network or server error while cancelling booking' }
  }
}

export const confirmBooking = async (
  payload: ConfirmBookingRequest,
): Promise<ApiResult<void>> => {
  try {
    const response = await apiPost<ConfirmBookingResponse>('frontApp/confirmBooking', payload)
    if (response.error) {
      return { success: false, message: response.message || 'Failed to confirm booking' }
    }
    return { success: true, data: undefined }
  }
  catch {
    return { success: false, message: 'Network or server error while confirming booking' }
  }
}
