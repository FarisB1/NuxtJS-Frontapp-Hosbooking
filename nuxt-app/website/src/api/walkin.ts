import {apiClient} from "@/lib";
import {ApiResult, ApiResultWithIndex, ReservationCustomer} from './types';

// --- Interfaces (you can reuse shared types from booking) ---

export interface SaveCustomerRequest {
    reservationId: string
    page: SaveCustomerPage;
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

export type SaveCustomerPage = "BOOKING_DETAIL" | "WALK_IN" | "BOOKING";

export interface SaveCustomerResponse {
    error: boolean
    message: string
    errorIndex: number | null
    customer: SavedCustomer
}

export interface SavedCustomer {
    id: string
    title: string
    company: string
    firstName: string
    lastName: string
    name: string
    email: string
    secondaryEmail: string
    dialCode: string
    contactNumber: string
    street: string
    city: string
    postalCode: string
    country: string
    countryName: string
    state: string
    province: string
    totalBookings: string
    status: string
    uid: string
    accountNumber: string
    taxReceiverCode: string
    type: number
    commission: string
    dob: string
    gender: string
    tags: string[]
}

// --- API Call: Save Walk-In Customer ---

/**
 * Saves a customer record during the walk-in flow.
 * POST /frontApp/saveCustomer
 */
export const saveWalkInCustomer = async (
    request: SaveCustomerRequest
): Promise<ApiResultWithIndex<ReservationCustomer>> => {
    try {
        const response = await apiClient.post<SaveCustomerResponse>(
            '/frontApp/saveCustomer',
            request
        );

        const { error, message, customer, errorIndex } = response.data;

        if (error || !customer) {
            return {
                success: false,
                message: message || 'Failed to save customer',
                errorIndex:
                    typeof errorIndex === 'string'
                        ? errorIndex
                        : typeof errorIndex === 'number'
                            ? errorIndex.toString()
                            : undefined,
            };
        }

        return {
            success: true,
            data: customer,
        };
    } catch {
        return {
            success: false,
            message: 'Network or server error while saving customer',
            errorIndex: undefined,
        };
    }
};

// --- Interfaces ---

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
    agree: "1" | "0"
}

export interface ConfirmBookingResponse {
    error: boolean
    message: string
    finish: boolean
}

// --- API Call: Cancel Walk-In Booking ---

/**
 * Cancels a reservation in the walk-in flow.
 * POST /frontApp/cancelBooking
 */
export const cancelBooking = async (
    reservationId: string
): Promise<ApiResult<void>> => {
    try {
        const payload: CancelBookingRequest = { reservationId };

        const response = await apiClient.post<CancelBookingResponse>(
            '/frontApp/cancelBooking',
            payload
        );

        const { error, message } = response.data;

        if (error) {
            return {
                success: false,
                message: message || 'Failed to cancel booking',
            };
        }

        return {
            success: true,
            data: undefined,
        };
    } catch {
        return {
            success: false,
            message: 'Network or server error while cancelling booking',
        };
    }
};

// --- API Call: Confirm Walk-In Booking ---

/**
 * Confirms a walk-in booking with all required reservation info.
 * POST /frontApp/confirmBooking
 */
export const confirmBooking = async (
    payload: ConfirmBookingRequest
): Promise<ApiResult<void>> => {
    try {
        const response = await apiClient.post<ConfirmBookingResponse>(
            '/frontApp/confirmBooking',
            payload
        );

        const { error, message } = response.data;

        if (error) {
            return {
                success: false,
                message: message || 'Failed to confirm booking',
            };
        }

        return {
            success: true,
            data: undefined,
        };
    } catch {
        return {
            success: false,
            message: 'Network or server error while confirming booking',
        };
    }
};
