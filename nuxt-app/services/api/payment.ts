import { apiGet, apiPost, toApiMessage } from './client'
import type { ApiResult } from './types'

export interface PostProcessPaymentPayload {
  reservationId: string
  provider: 'STRIPE' | 'HOBEX' | 'SAFERPAY' | 'MOLLIE' | 'PAYPAL'
  paymentIntent?: string
  paymentIntentClientSecret?: string
  redirectStatus?: string
  resourcePath?: string
  token?: string
  status?: string
  orderID?: string
}

export interface PostProcessPaymentResponse {
  error: boolean
  message: string
  [key: string]: unknown
}

export type PaymentProvider = 'HOBEX' | 'STRIPE' | 'SAFERPAY'

export interface StripeWidgetData {
  id: string
  publishableKey: string
}

export interface HobexWidgetData {
  widgetUrl: string
  brands: string
}

export interface SaferPayWidgetData {
  url: string
}

export type KnownWidgetData = StripeWidgetData | HobexWidgetData | SaferPayWidgetData

export interface TypedPaymentWidgetResponse {
  error: boolean
  message: string
  provider: PaymentProvider
  paymentData: KnownWidgetData | null
  redirectUrl: string
  payableBalance: number
  payingPercentage: number
  partPaymentInfo: string
  isPayingPart: boolean
  splitPayments: unknown[] | Record<string, unknown> | null
}

export interface SaferPayTokenPayload {
  referenceNumber: string
  token: string
}

export const postProcessPayment = async (
  data: PostProcessPaymentPayload,
): Promise<ApiResult<PostProcessPaymentResponse>> => {
  try {
    const response = await apiPost<PostProcessPaymentResponse>('frontApp/payment/process', data)
    if (response.error) {
      return { success: false, message: response.message }
    }
    return { success: true, data: { error: false, message: response.message } }
  }
  catch (error) {
    return { success: false, message: toApiMessage(error, 'Payment processing failed') }
  }
}

export const getPaymentWidgetData = async (
  reservationId: string,
  isCustom = 'NO',
  percentage?: string,
): Promise<ApiResult<TypedPaymentWidgetResponse>> => {
  try {
    const data = await apiGet<TypedPaymentWidgetResponse>('frontApp/payment/getId', {
      reservationId,
      isCustom,
      percentage,
    })

    if (data.error) {
      return {
        success: false,
        message: data.message || 'Zahlungsdaten konnten nicht geladen werden',
      }
    }

    return { success: true, data }
  }
  catch (error) {
    return {
      success: false,
      message: toApiMessage(error, 'Unerwarteter Fehler beim Laden der Zahlungsdaten'),
    }
  }
}

export const postSaferPayToken = async (
  payload: SaferPayTokenPayload,
): Promise<ApiResult<null>> => {
  try {
    const data = await apiPost<{ error: boolean, message?: string }>('frontApp/payment/saferPay', payload)
    if (data.error) {
      return {
        success: false,
        message: data.message || 'Fehler beim Verarbeiten der SaferPay-Zahlung',
      }
    }
    return { success: true, data: null }
  }
  catch (error) {
    return {
      success: false,
      message: toApiMessage(error, 'Netzwerkfehler bei der SaferPay-Verarbeitung'),
    }
  }
}
