import { AxiosError } from 'axios';
import {apiClient} from "@/lib";
import {ApiResult, ApiResultWithIndex, ReservationCustomer} from './types';

// --- Interfaces ---

export interface ReservationResponse {
    detail: ReservationDetail
    formConfig: ReservationFormConfig
}

export interface ReservationDetail {
    haveOnlinePayment: boolean
    paymentPage: string
    haveCheckInPinRooms: boolean
    rooms: ReservationRoom[]
    house: ReservationHouse
    reservation: ReservationData
}

export interface ReservationRoom {
    detailId: string
    category: string
    travellers: Traveller[]
}

export interface Traveller {
    id: string
    clientId: string
    reservationId: string
    detailId: string
    type: string
    title: string
    firstName: string
    lastName: string
    email: string
    dob: string
    gender: string
    split: number
    roomType: string
    birthPlace: string
    birthCountry: string
    selectedAge: string
    passport: PassportInfo
    country: string
    state: string
    street: string
    city: string
    postalCode: string
    province: string
}

export interface PassportInfo {
    file?: string
    type?: string
    number?: string
    issuedDate?: string
    issuedPlace?: string
}

export interface ReservationHouse {
    amenities: ReservationAmenity[]
    image: string
    name: string
    description: string
    contact: ReservationContact
    parking: ReservationParking
}

export interface ReservationAmenity {
    id: number
    name: string
    image: string
    url: string
}

export interface ReservationContact {
    street: string
    city: string
    postalCode: string
    country: string
    state: string
    latitude: string
    longitude: string
}

export interface ReservationParking {
    show: boolean
    info: string
    latitude: string
    longitude: string
}

export interface ReservationData {
    id: string
    domain: string
    reservationCode: string
    clientId: string
    referenceNumber: string
    source: ReservationSource
    checkIn: string
    checkOut: string
    isLastMinute: boolean
    totalNights: string
    totalRooms: string
    amount: ReservationAmount
    guests: ReservationGuests
    invoice: ReservationInvoice
    madeOn: string
    madeBy: string
    customer: ReservationCustomer
    contactPerson: ReservationContactPerson
    idDetail: IDDetail
    insurance: ReservationInsurance
    status: ReservationStatus
    fiscal: ReservationFiscal
    house: ReservationHouseInfo
    settings: ReservationSettings
    group: ReservationGroup
    note: string
    formConfig: ReservationFormConfig
    showCode: string
    guestSheet?: GuestSheet
}

export interface GuestSheet {
    settings: {
        providerId: string;
        providerName: string;
        canUpload: boolean;
        canPreRegister: boolean;
    };
    uploaded: boolean;
    status: string;
    sheetNumber: string;
    uid: string;
    date: string;
    signature?: string;
    sheetUrl: string;
}

export interface ReservationSource {
    id: string
    name: string
    link: string
}

export interface ReservationAmount {
    total: string
    room: number
    roomNetto: number
    roomTaxAmount: number
    article: string
    insurance: string
    restaurant: string
    taxPercentage: string
    prePaid: boolean
    paid: number
    realPaid: number | null
    haveBalance: boolean
    balance: number
    voucherNumber: string
    commission: {
        amount: string
        percentage: string
    }
    haveCC: boolean
}

export interface ReservationGuests {
    adults: string
    children: string
    total: number
}

export interface ReservationInvoice {
    generated: boolean
    number: string
    date: string
    invoiceByHouse: string
    invoiceNumberHouseId: number
    prefix: string
}

export interface ReservationContactPerson {
    title: string
    firstName: string
    lastName: string
    dialCode: string
    contactNumber: string
    email: string
}

export interface IDDetail {
    expiry: string
    issuedPlace: string
    uploaded: string
    file: string
    name: string
    number: string
    issuedDate: string | null
    type: string
}

export interface ReservationInsurance {
    token: string
    name: string
    productCode: string
    amount: string
    number: string
    status: string
    manuallyCancelled: string
    url: string
    addedOn: string
    insuredAmount: string
}

export interface ReservationStatus {
    isActive: boolean
    isConfirmed: boolean
    isOffer: boolean
    offerEndDate: string
    archiveReason: string
    archivedOn: string
    archivedBy: string
}

export interface ReservationFiscal {
    settings: {
        active: boolean
        providerId: string
        providerName: string
    }
    uploaded: boolean
    preUploaded: boolean
    isSdiPending: boolean
    id: string
    portalId: string
    portalName: string
    referenceNumber: string
    date: string
    signature: string
    data: string
    receiptUrl: string
}

export interface ReservationHouseInfo {
    id: string
    clientId: string
    cashBookId: string
    name: string
    companyName: string
    country: string
    email: string
    mailServer: string
    insurance: {
        have: boolean
        AgencyNumber: string
        products: string[]
    }
}

export interface ReservationSettings {
    currency: string
    waveCityTax: string
    scsn: {
        checkInWithOutData: string
        checkInWithOutPayment: string
        checkOutWithOutPayment: string
        checkInType: string
        checkInPaymentType: string
    }
}

export interface ReservationGroup {
    id: string
    have: boolean
    name: string
    isCompanyPay: boolean
}

export interface ReservationFormConfig {
    [key: string]: string
    homeNationals: string
    firstName: string
    lastName: string
    dateOfBirth: string
    gender: string
    email: string
    childAge: string
    street: string
    postalCode: string
    city: string
    country: string
    state: string
    province: string
    birthCountry: string
    placeOfBirth: string
    documentType: string
    documentNumber: string
    documentIssuedPlace: string
    documentIssuedDate: string
    scanPassport: string
}

// --- API Call: Get Reservation Details ---

/**
 * Fetches detailed reservation data using reference ID
 * GET /frontApp/bookingDetail
 */
export const getReservationDetails = async (
    referenceId: string,
    page: string = "fullView"  // Set default here
): Promise<ApiResult<ReservationResponse>> => {
    try {
        const response = await apiClient.get("/frontApp/bookingDetail", {
            params: {
                page: page,
                id: referenceId,
            },
        })

        const { error, message, detail, formConfig } = response.data

        if (error || !detail || !formConfig) {
            return {
                success: false,
                message: message || "Failed to fetch reservation details",
            }
        }

        return {
            success: true,
            data: {
                detail,
                formConfig,
            },
        }
    } catch {
        return {
            success: false,
            message: "Network or server error while fetching reservation details",
        }
    }
}

/**
 * Quickly verifies if a reservation exists (used before full fetch)
 * GET /frontApp/bookingDetail?page=confirmBooking
 */
export const verifyReservationExists = async (
    referenceId: string
): Promise<boolean> => {
    try {
        const response = await apiClient.get("/frontApp/bookingDetail", {
            params: {
                page: "confirmBooking",
                id: referenceId,
            },
        })

        const { error, detail } = response.data

        // If error is true or detail is missing, consider it invalid
        return !error && !!detail
    } catch {
        return false
    }
}


/**
 * Confirms a reservation via user action (on booking detail view).
 * POST /frontApp/confirmBookingByUser
 */
export const confirmBookingByUser = async (
    reservationId: string
): Promise<ApiResult<void>> => {
    try {
        const response = await apiClient.post("/frontApp/confirmBookingByUser", {
            reservationId,
        });

        const { error, message } = response.data;

        if (error === undefined) {
            return {
                success: false,
                message: "Unexpected server response",
            };
        }

        if (error) {
            return {
                success: false,
                message: message || "Failed to confirm booking",
            };
        }

        return {
            success: true,
            data: undefined,
        };
    } catch {
        return {
            success: false,
            message: "Network or server error while confirming booking",
        };
    }
};



// --- Interfaces ---

export interface CheckEmailRequest {
    type: "MAIN_MAIL" | "SECONDARY_MAIL";
    reservationId: string;
    customerId: string;
    email: string;
    step: 1 | 2;
    otp?: string;
}

export interface CheckEmailResponse {
    error: boolean;
    message: string;
    customerId: string;
    customer: ReservationCustomer | null;
}

// --- API Call: Check Email ---

/**
 * Verifies if the given email matches the reservation/customer and fetches customer details.
 * POST /frontApp/checkEmail
 */
export const checkEmail = async (
    payload: CheckEmailRequest
): Promise<ApiResult<CheckEmailResponse>> => {
    try {
        const { data } = await apiClient.post<CheckEmailResponse>(
            "/frontApp/checkEmail",
            payload
        );

        // Step 1: Valid email, OTP sent (customer = null)
        // Step 2: OTP verified, returns full customer

        if (data.error || (payload.step === 2 && !data.customer)) {
            return {
                success: false,
                message: data.message || "Invalid email or OTP",
            };
        }

        return {
            success: true,
            data,
        };
    } catch (err: unknown) {
        const error = err as AxiosError<{ message?: string }>;
        return {
            success: false,
            message: error.response?.data?.message || error.message || "Email verification failed",
        };
    }
};

// --- Interfaces ---

export type UpdateCustomerPage = 'BOOKING_DETAIL' | 'WALK_IN';

export interface UpdateCustomerRequest {
    reservationId: string;
    page: UpdateCustomerPage;
    customer: UpdateCustomerInput;
}

export interface UpdateCustomerInput {
    id: string;
    title: string;
    company: string;
    firstName: string;
    lastName: string;
    name: string;
    email?: string;
    dialCode: string;
    contactNumber: string;
    street: string;
    city: string;
    postalCode: string;
    country: string;
    countryName: string;
    state: string;
    province: string;
    type: number;
}

// --- Response Interfaces ---

export interface UpdateCustomerResponse {
    error: boolean;
    message: string;
    errorIndex: number | null;
    customer: UpdatedCustomer;
}

export interface UpdatedCustomer {
    id: string;
    title: string;
    company: string;
    firstName: string;
    lastName: string;
    name: string;
    email: string;
    secondaryEmail: string;
    dialCode: string;
    contactNumber: string;
    street: string;
    city: string;
    postalCode: string;
    country: string;
    countryName: string;
    state: string;
    province: string;
    totalBookings: string;
    status: string;
    uid: string;
    accountNumber: string;
    taxReceiverCode: string;
    type: number;
    commission: string;
    dob: string;
    gender: string;
    tags: string[];
}

/**
 * Updates an existing customer in the reservation.
 * POST /frontApp/updateCustomer
 */
export const updateCustomer = async (
    request: UpdateCustomerRequest
): Promise<ApiResultWithIndex<UpdatedCustomer>> => {
    try {
        const response = await apiClient.post<UpdateCustomerResponse>(
            '/frontApp/updateCustomer',
            request
        );

        const { error, message, customer, errorIndex } = response.data;

        if (error || !customer) {
            return {
                success: false,
                message: message || 'Failed to update customer',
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
            message: 'Network or server error while updating customer',
            errorIndex: undefined,
        };
    }
};

// --- Interfaces ---

export interface UpdateTravellerRequest {
    fromPage: "booking" | string
    id: string
    type: string
    firstName: string
    lastName: string
    email: string
    dob: string
    gender: string
    street: string
    postalCode: string
    city: string
    country: string
    state: string
    province: string
    birthPlace: string
    birthCountry: string
    documentType: string
    documentNumber: string
    documentIssuedDate: string
    documentIssuedPlace: string
}

export interface UpdateTravellerResponse {
    error: boolean
    message: string
    errorIndex: number | null
    traveller: Traveller
}

// --- API Call: Update Traveller ---

/**
 * Updates a specific traveller's data in a reservation.
 * POST /frontApp/updateTraveller
 */
export const updateTraveller = async (
    travellerData: UpdateTravellerRequest
): Promise<ApiResultWithIndex<Traveller>> => {
    try {
        const response = await apiClient.post<UpdateTravellerResponse>(
            '/frontApp/updateTraveller',
            travellerData
        );

        const { error, message, traveller, errorIndex } = response.data;

        if (error || !traveller) {
            return {
                success: false,
                message: message || 'Failed to update traveller',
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
            data: traveller,
        };
    } catch {
        return {
            success: false,
            message: 'Network or server error while updating traveller',
            errorIndex: undefined,
        };
    }
};

// --- Interfaces ---

export interface UploadPassportParams {
    id: string
    passport: string // base64 string, must include data:image/... prefix
    agree?: string | number // default to "1"
    errorCount?: string | number // default to "0"
}

export interface UploadPassportResponse {
    error: boolean
    message: string
    traveller: Traveller
}

// --- API Call: Upload Passport ---

/**
 * Uploads a scanned or photographed passport for a traveller.
 * POST /frontApp/uploadPassport
 */
export async function uploadPassportImage({
  id,
  passport,
  agree = '1',
  errorCount = '0',
}: UploadPassportParams): Promise<ApiResult<Traveller>> {
    try {
        const formData = new FormData();
        formData.append('id', id);
        formData.append('passport', passport);
        formData.append('agree', String(agree));
        formData.append('errorCount', String(errorCount));

        const response = await apiClient.post<UploadPassportResponse>(
            '/frontApp/uploadPassport',
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            }
        );

        const { error, message, traveller } = response.data;

        if (error || !traveller) {
            return {
                success: false,
                message: message || 'Failed to upload passport image',
            };
        }

        return {
            success: true,
            data: traveller,
        };
    } catch {
        return {
            success: false,
            message: 'Network or server error while uploading passport image',
        };
    }
}

// --- Interfaces ---

export interface CheckInPin {
    number: string
    passCode: string
    slotOrPassCode: string
}

export interface CheckInPinsResponse {
    error: boolean
    message: string
    rooms: CheckInPin[]
}

// --- API Call: Get Check-In PINs ---

/**
 * Retrieves smart lock PINs for rooms in a reservation.
 * GET /frontApp/checkInPins
 */
export async function getCheckInPins(
    reservationId: string
): Promise<ApiResult<CheckInPin[]>> {
    try {
        const response = await apiClient.get<CheckInPinsResponse>('/frontApp/checkInPins', {
            params: { id: reservationId },
        });

        const { error, message, rooms } = response.data;

        if (error || !rooms) {
            return {
                success: false,
                message: message || 'Failed to fetch check-in PINs',
            };
        }

        return {
            success: true,
            data: rooms,
        };
    } catch {
        return {
            success: false,
            message: 'Network or server error while fetching check-in PINs',
        };
    }
}

/**
 * Retrieves invoice and open in new tab.
 * GET /content/printInvoice
 */
export const printInvoice = async (
    reservationId: string
): Promise<ApiResult<void>> => {
    try {
        const response = await apiClient.get(`/content/printInvoice`, {
            params: { id: reservationId },
            responseType: "blob",
            headers: {
                Accept: "application/pdf",
            },
        })

        const contentType = response.headers["content-type"]

        // Check if it's actually a PDF or error disguised as blob
        if (!contentType?.includes("application/pdf")) {
            // Try to read blob as JSON
            const errorText = await response.data.text()
            const errorJson = JSON.parse(errorText)

            return {
                success: false,
                message: errorJson.message || "Failed to generate invoice PDF",
            }
        }

        const blob = new Blob([response.data], { type: "application/pdf" })
        const url = window.URL.createObjectURL(blob)
        window.open(url, "_blank")

        return { success: true, data: undefined }
    } catch {
        return {
            success: false,
            message: "Network or server error while generating invoice PDF",
        }
    }
}

// --- Interfaces ---

export interface SaveSignatureRequest {
    reservationId: string
    signature: string // must be a base64 data URL, e.g., "data:image/png;base64,..."
}

export interface SaveSignatureResponse {
    error: boolean
    message: string
    signature: string // URL to uploaded signature image
}

/**
 * Submits a base64-encoded signature for a reservation.
 * POST /frontApp/saveSignature
 */
export async function saveSignature(
    payload: SaveSignatureRequest
): Promise<ApiResult<string>> {
    try {
        const response = await apiClient.post<SaveSignatureResponse>(
            "/frontApp/saveSignature",
            payload
        )

        const { error, message, signature } = response.data

        if (error || !signature) {
            return {
                success: false,
                message: message || "Failed to save signature",
            }
        }

        return {
            success: true,
            data: signature,
        }
    } catch {
        return {
            success: false,
            message: "Network or server error while saving signature",
        }
    }
}


// --- Interfaces ---

export interface FindReservationRequest {
    referenceNumber: string;
}

export interface FindReservationResponse {
    error: boolean;
    message: string;
    code: string;
}

// --- API Call: Find Reservation ---

/**
 * Searches for a reservation by its reference number.
 * POST /front/findReservation
 */
export async function findReservation(
    payload: FindReservationRequest
): Promise<ApiResult<FindReservationResponse>> {
    try {
        const { data } = await apiClient.post<FindReservationResponse>(
            "/front/findReservation",
            payload
        );

        if (data.error) {
            return {
                success: false,
                message: data.message || "Booking not found!",
            };
        }

        return {
            success: true,
            data,
        };
    } catch (err: unknown) {
        const error = err as AxiosError<{ message?: string }>;
        return {
            success: false,
            message: error.response?.data?.message || error.message || "Failed to find reservation!",
        };
    }
}