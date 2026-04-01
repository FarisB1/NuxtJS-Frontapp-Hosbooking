export type LanguageCode = 'en'

export type ReservationMethod = 'online' | 'no_booking' | 'company'
export type RecoveryMode = 'forgot_passcode' | 'lost_card'
export type PaymentMethod = 'card' | 'cash' | 'mobile' | 'waived'
export type PaymentStatus = 'idle' | 'processing' | 'paid'

export interface CustomerDetails {
  title: string
  company: string
  firstName: string
  lastName: string
  email: string
  secondaryEmail: string
  dialCode: string
  phone: string
  dateOfBirth: string
  roomType: string
  guestCount: number
  specialRequests: string
  address: string
  city: string
  postalCode: string
  country: string
  state: string
  province: string
  uid: string
}

export interface RecoveryLookupInput {
  firstName: string
  lastName: string
  email: string
  phone: string
  bookingReference: string
}

export interface ExistingBookingSummary {
  found: boolean
  bookingId: string
  reservationId: string
  status: string
  guestName: string
  email: string
  phone: string
  roomName: string
  arrivalDate: string
  departureDate: string
  total: number | null
  raw: Record<string, unknown> | null
}

export interface InvoiceItem {
  id: string
  name: string
  description: string
  quantity: number
  unitPrice: number
}

export interface InvoiceData {
  invoiceNumber: string
  issueDate: string
  taxRate: number
  subtotal: number
  tax: number
  total: number
  items: InvoiceItem[]
  note: string
}

export interface RecoveryResult {
  found: boolean
  requiresPayment: boolean
  message: string
  customer: Partial<CustomerDetails> | null
  invoiceItems: InvoiceItem[]
  existingPasscode?: string
}

export interface PaymentSnapshot {
  language: LanguageCode
  selectedReservationMethod: ReservationMethod | null
  recoveryMode: RecoveryMode | null
  customerDetails: CustomerDetails
  invoice: InvoiceData | null
  paymentMethod: PaymentMethod | null
  existingBooking: ExistingBookingSummary | null
}

export interface WalkInSearchState {
  houseId: string
  checkIn: string
  checkOut: string
  adults: number
  children: number
  rooms: number
}
