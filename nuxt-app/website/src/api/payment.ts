import { AxiosError } from 'axios';
import {apiClient} from "@/lib";
import {ApiResult} from './types';

// --- Interfaces ---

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
}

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

// --- API Call: Post-Process ReservationPayment ---

/**
 * Finalizes the payment after the external payment provider redirects back.
 * POST /frontApp/payment/process
 */
export const postProcessPayment = async (
    data: PostProcessPaymentPayload
): Promise<ApiResult<PostProcessPaymentResponse>> => {
    try {
        const response = await apiClient.post<PostProcessPaymentResponse>(
            '/frontApp/payment/process',
            data
        );

        if (response.data.error) {
            return {
                success: false,
                message: response.data.message,
            };
        }

        return {
            success: true,
            data: {
                error: false,
                message: response.data.message,
            },
        };
    } catch (err: unknown) {
        const error = err as AxiosError<{ message?: string }>;
        return {
            success: false,
            message:
                error.response?.data?.message ||
                error.message,
        };
    }
};

// --- Interfaces ---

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
    url: string;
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

// --- API Call: Get ReservationPayment Widget Data ---

/**
 * Retrieves data to initialize the payment widget (e.g., SaferPay, Hobex, Stripe).
 * GET /frontApp/payment/getId
 */
export const getPaymentWidgetData = async (
    reservationId: string,
    isCustom: string = 'NO',
    percentage?: string
): Promise<ApiResult<TypedPaymentWidgetResponse>> => {
    try {
        const params = { reservationId, isCustom, percentage };

        const response = await apiClient.get<TypedPaymentWidgetResponse>('/frontApp/payment/getId', { params });

        if (response.data.error) {
            return {
                success: false,
                message: response.data.message || 'Zahlungsdaten konnten nicht geladen werden',
            };
        }

        return {
            success: true,
            data: response.data,
        };
    } catch (err: unknown) {
        const error = err as AxiosError<{ message?: string }>;
        return {
            success: false,
            message:
                error.response?.data?.message ||
                error.message ||
                'Unerwarteter Fehler beim Laden der Zahlungsdaten',
        };
    }
};

// --- Interfaces ---

export interface SaferPayTokenPayload {
    referenceNumber: string
    token: string
}

// --- API Call: Post SaferPay Token ---

/**
 * Posts SaferPay token and reference number for final server-side validation.
 * POST /frontApp/payment/saferPay
 */
export const postSaferPayToken = async (
    payload: SaferPayTokenPayload
): Promise<ApiResult<null>> => {
    try {
        const { data } = await apiClient.post('/frontApp/payment/saferPay', payload);

        if (data.error) {
            return {
                success: false,
                message: data.message || 'Fehler beim Verarbeiten der SaferPay-Zahlung',
            };
        }

        return {
            success: true,
            data: null,
        };
    } catch (err: unknown) {
        const error = err as AxiosError<{ message?: string }>;
        return {
            success: false,
            message:
                error.response?.data?.message ||
                error.message ||
                'Netzwerkfehler bei der SaferPay-Verarbeitung',
        };
    }
};
