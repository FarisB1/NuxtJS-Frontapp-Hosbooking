import { apiGet, apiPost, toApiMessage } from './client'
import type { ApiResult, ApiResultWithIndex, ReservationCustomer } from './types'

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

export interface ReservationHouse {
  amenities: ReservationAmenity[]
  image: string
  name: string
  description: string
  contact: ReservationContact
  parking: ReservationParking
}

export interface ReservationRoom {
  detailId: string
  category: string
  travellers: Traveller[]
}

export interface GuestSheet {
  settings: {
    providerId: string
    providerName: string
    canUpload: boolean
    canPreRegister: boolean
  }
  uploaded: boolean
  status: string
  sheetNumber: string
  uid: string
  date: string
  signature?: string
  sheetUrl: string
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
}

export interface ReservationFiscal {
  haveFiscalization: boolean
  fiscalReceipt: string
  fiscalInvoice: string
}

export interface ReservationHouseInfo {
  id: string
  name: string
}

export interface ReservationSettings {
  paymentPage: string
}

export interface ReservationGroup {
  id: string
  name: string
}

export interface ReservationFormConfig {
  title: string[]
  gender: string[]
  country: string[]
  birthCountry: string[]
  documentType: string[]
  state: string[]
  documentNumber: string
  documentIssuedPlace: string
  documentIssuedDate: string
  scanPassport: string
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

export interface ReservationDetail {
  haveOnlinePayment: boolean
  paymentPage: string
  haveCheckInPinRooms: boolean
  rooms: ReservationRoom[]
  house: ReservationHouse
  reservation: ReservationData
}

export interface ReservationResponse {
  detail: ReservationDetail
  formConfig: ReservationFormConfig
}

export interface CheckEmailRequest {
  type: 'MAIN_MAIL' | 'SECONDARY_MAIL'
  reservationId: string
  customerId: string
  email: string
  step: 1 | 2
  otp?: string
}

export interface CheckEmailResponse {
  error: boolean
  message: string
  customerId: string
  customer: ReservationCustomer | null
}

export type UpdateCustomerPage = 'BOOKING_DETAIL' | 'WALK_IN'

export interface UpdateCustomerRequest {
  reservationId: string
  page: UpdateCustomerPage
  customer: UpdateCustomerInput
}

export interface UpdateCustomerInput {
  id: string
  title: string
  company: string
  firstName: string
  lastName: string
  name: string
  email?: string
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

export interface UpdateCustomerResponse {
  error: boolean
  message: string
  errorIndex: number | null
  customer: ReservationCustomer
}

export interface UpdateTravellerRequest {
  fromPage: 'booking' | string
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

export interface UploadPassportParams {
  id: string
  passport: string
  agree?: string | number
  errorCount?: string | number
}

export interface UploadPassportResponse {
  error: boolean
  message: string
  traveller: Traveller
}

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

export interface SaveSignatureRequest {
  reservationId: string
  signature: string
}

export interface SaveSignatureResponse {
  error: boolean
  message: string
  signature: string
}

export interface FindReservationRequest {
  referenceNumber: string
}

export interface FindReservationResponse {
  error: boolean
  message: string
  code: string
}

export const getReservationDetails = async (
  referenceId: string,
  page = 'fullView',
): Promise<ApiResult<ReservationResponse>> => {
  try {
    const response = await apiGet<{
      error: boolean
      message: string
      detail: ReservationDetail
      formConfig: ReservationFormConfig
    }>('frontApp/bookingDetail', { page, id: referenceId })

    if (response.error || !response.detail || !response.formConfig) {
      return { success: false, message: response.message || 'Failed to fetch reservation details' }
    }

    return { success: true, data: { detail: response.detail, formConfig: response.formConfig } }
  }
  catch {
    return { success: false, message: 'Network or server error while fetching reservation details' }
  }
}

export const verifyReservationExists = async (referenceId: string): Promise<boolean> => {
  try {
    const response = await apiGet<{ error: boolean, detail?: ReservationDetail }>('frontApp/bookingDetail', {
      page: 'confirmBooking',
      id: referenceId,
    })
    return !response.error && !!response.detail
  }
  catch {
    return false
  }
}

export const confirmBookingByUser = async (
  reservationId: string,
): Promise<ApiResult<void>> => {
  try {
    const response = await apiPost<{ error?: boolean, message?: string }>('frontApp/confirmBookingByUser', { reservationId })
    if (response.error === undefined) {
      return { success: false, message: 'Unexpected server response' }
    }
    if (response.error) {
      return { success: false, message: response.message || 'Failed to confirm booking' }
    }
    return { success: true, data: undefined }
  }
  catch {
    return { success: false, message: 'Network or server error while confirming booking' }
  }
}

export const checkEmail = async (
  payload: CheckEmailRequest,
): Promise<ApiResult<CheckEmailResponse>> => {
  try {
    const data = await apiPost<CheckEmailResponse>('frontApp/checkEmail', payload)
    if (data.error || (payload.step === 2 && !data.customer)) {
      return { success: false, message: data.message || 'Invalid email or OTP' }
    }
    return { success: true, data }
  }
  catch (error) {
    return { success: false, message: toApiMessage(error, 'Email verification failed') }
  }
}

export const updateCustomer = async (
  request: UpdateCustomerRequest,
): Promise<ApiResultWithIndex<ReservationCustomer>> => {
  try {
    const response = await apiPost<UpdateCustomerResponse>('frontApp/updateCustomer', request)
    const { error, message, customer, errorIndex } = response

    if (error || !customer) {
      return {
        success: false,
        message: message || 'Failed to update customer',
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
      message: 'Network or server error while updating customer',
      errorIndex: undefined,
    }
  }
}

export const updateTraveller = async (
  travellerData: UpdateTravellerRequest,
): Promise<ApiResultWithIndex<Traveller>> => {
  try {
    const response = await apiPost<UpdateTravellerResponse>('frontApp/updateTraveller', travellerData)
    const { error, message, traveller, errorIndex } = response

    if (error || !traveller) {
      return {
        success: false,
        message: message || 'Failed to update traveller',
        errorIndex:
          typeof errorIndex === 'string'
            ? errorIndex
            : typeof errorIndex === 'number'
              ? `${errorIndex}`
              : undefined,
      }
    }

    return { success: true, data: traveller }
  }
  catch {
    return {
      success: false,
      message: 'Network or server error while updating traveller',
      errorIndex: undefined,
    }
  }
}

export const uploadPassportImage = async ({
  id,
  passport,
  agree = '1',
  errorCount = '0',
}: UploadPassportParams): Promise<ApiResult<Traveller>> => {
  try {
    const formData = new FormData()
    formData.append('id', id)
    formData.append('passport', passport)
    formData.append('agree', `${agree}`)
    formData.append('errorCount', `${errorCount}`)

    const response = await apiPost<UploadPassportResponse>('frontApp/uploadPassport', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })

    if (response.error || !response.traveller) {
      return { success: false, message: response.message || 'Failed to upload passport image' }
    }

    return { success: true, data: response.traveller }
  }
  catch {
    return { success: false, message: 'Network or server error while uploading passport image' }
  }
}

export const getCheckInPins = async (
  reservationId: string,
): Promise<ApiResult<CheckInPin[]>> => {
  try {
    const response = await apiGet<CheckInPinsResponse>('frontApp/checkInPins', { id: reservationId })
    if (response.error || !response.rooms) {
      return { success: false, message: response.message || 'Failed to fetch check-in PINs' }
    }
    return { success: true, data: response.rooms }
  }
  catch {
    return { success: false, message: 'Network or server error while fetching check-in PINs' }
  }
}

export const printInvoice = async (reservationId: string): Promise<ApiResult<Blob>> => {
  try {
    const response = await apiGet<Blob>('content/printInvoice', { id: reservationId }, {
      responseType: 'blob',
      headers: {
        Accept: 'application/pdf',
      },
    })

    return { success: true, data: response }
  }
  catch {
    return { success: false, message: 'Network or server error while generating invoice PDF' }
  }
}

export const saveSignature = async (
  payload: SaveSignatureRequest,
): Promise<ApiResult<string>> => {
  try {
    const response = await apiPost<SaveSignatureResponse>('frontApp/saveSignature', payload)
    if (response.error || !response.signature) {
      return { success: false, message: response.message || 'Failed to save signature' }
    }
    return { success: true, data: response.signature }
  }
  catch {
    return { success: false, message: 'Network or server error while saving signature' }
  }
}

export const findReservation = async (
  payload: FindReservationRequest,
): Promise<ApiResult<FindReservationResponse>> => {
  try {
    const data = await apiPost<FindReservationResponse>('front/findReservation', payload)
    if (data.error) {
      return { success: false, message: data.message || 'Booking not found!' }
    }
    return { success: true, data }
  }
  catch (error) {
    return { success: false, message: toApiMessage(error, 'Failed to find reservation!') }
  }
}
