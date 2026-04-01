import type {
  CustomerDetails,
  InvoiceData,
  InvoiceItem,
  RecoveryLookupInput,
  RecoveryMode,
  RecoveryResult,
  ReservationMethod,
} from '~~/types/kiosk'

export const emptyCustomerDetails = (): CustomerDetails => ({
  title: '',
  company: '',
  firstName: '',
  lastName: '',
  email: '',
  secondaryEmail: '',
  dialCode: '',
  phone: '',
  dateOfBirth: '',
  roomType: '',
  guestCount: 1,
  specialRequests: '',
  address: '',
  city: '',
  postalCode: '',
  country: '',
  state: '',
  province: '',
  uid: '',
})

export const emptyRecoveryLookup = (): RecoveryLookupInput => ({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  bookingReference: '',
})

const reservationServices: Record<ReservationMethod, InvoiceItem[]> = {
  online: [
    {
      id: 'room-access',
      name: 'Online Reservation Activation',
      description: 'Digital access confirmation and room onboarding',
      quantity: 1,
      unitPrice: 119,
    },
    {
      id: 'service-fee',
      name: 'Express Kiosk Service',
      description: 'Fast-track touch kiosk check-in fee',
      quantity: 1,
      unitPrice: 8,
    },
  ],
  company: [
    {
      id: 'room-access',
      name: 'Company Reservation Confirmation',
      description: 'Corporate booking lookup and eligibility verification',
      quantity: 1,
      unitPrice: 109,
    },
    {
      id: 'support',
      name: 'Corporate Support Package',
      description: 'Managed company reservation handling and approval checks',
      quantity: 1,
      unitPrice: 11,
    },
  ],
  no_booking: [
    {
      id: 'deposit',
      name: 'Security Deposit Hold',
      description: 'Refundable deposit for access credential issuance',
      quantity: 1,
      unitPrice: 25,
    },
  ],
}

export const walkInRoomOptions = [
  {
    id: 'standard-queen',
    name: 'Standard Queen',
    description: 'One queen bed for a simple overnight stay',
    unitPrice: 139,
    maxGuests: 2,
  },
  {
    id: 'double-deluxe',
    name: 'Double Deluxe',
    description: 'Two beds with extra space for small groups',
    unitPrice: 189,
    maxGuests: 4,
  },
  {
    id: 'family-suite',
    name: 'Family Suite',
    description: 'Suite layout with lounge area for longer stays',
    unitPrice: 249,
    maxGuests: 5,
  },
] as const

const recoveryServices: Record<RecoveryMode, InvoiceItem[]> = {
  forgot_passcode: [
    {
      id: 'reissue',
      name: 'Digital Passcode Reissue',
      description: 'Secure passcode retrieval and resend',
      quantity: 1,
      unitPrice: 0,
    },
  ],
  lost_card: [
    {
      id: 'replacement',
      name: 'Access Card Replacement',
      description: 'Replacement card production and activation',
      quantity: 1,
      unitPrice: 14,
    },
  ],
}

export const reservationMethodLabels: Record<ReservationMethod, string> = {
  online: 'Already have booking',
  no_booking: 'No booking',
  company: 'Reserved by company',
}

export const recoveryModeLabels: Record<RecoveryMode, string> = {
  forgot_passcode: 'Forgot passcode',
  lost_card: 'Lost card',
}

export const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value)

export const formatDateTime = (value: string) =>
  new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))

export const generateInvoiceNumber = () => {
  const stamp = new Date()
  const date = `${stamp.getFullYear()}${String(stamp.getMonth() + 1).padStart(2, '0')}${String(stamp.getDate()).padStart(2, '0')}`
  const serial = Math.floor(1000 + Math.random() * 9000)
  return `HOS-${date}-${serial}`
}

export const generatePasscode = () =>
  `${Math.floor(100000 + Math.random() * 900000)}`

const summarizeTotals = (items: InvoiceItem[], taxRate = 0.1) => {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
  const tax = Number((subtotal * taxRate).toFixed(2))
  const total = Number((subtotal + tax).toFixed(2))
  return { subtotal, tax, total }
}

export const createInvoice = (items: InvoiceItem[], note: string): InvoiceData => {
  const taxRate = 0.1
  const totals = summarizeTotals(items, taxRate)

  return {
    invoiceNumber: generateInvoiceNumber(),
    issueDate: new Date().toISOString(),
    taxRate,
    items,
    note,
    ...totals,
  }
}

export const createReservationInvoice = (method: ReservationMethod) =>
  createInvoice(
    reservationServices[method],
    'Generated from the HOS self-service kiosk reservation flow.',
  )

export const createReservationInvoiceFromDetails = (
  method: ReservationMethod,
  customer: CustomerDetails,
) => {
  if (method !== 'no_booking') {
    return createReservationInvoice(method)
  }

  const selectedRoom = walkInRoomOptions.find(room => room.id === customer.roomType) ?? walkInRoomOptions[0]
  const extraGuests = Math.max(0, customer.guestCount - 1)

  const items: InvoiceItem[] = [
    {
      id: selectedRoom.id,
      name: `${selectedRoom.name} Booking`,
      description: `${selectedRoom.description}. Up to ${selectedRoom.maxGuests} guests.`,
      quantity: 1,
      unitPrice: selectedRoom.unitPrice,
    },
    {
      id: 'walk-in-registration',
      name: 'Walk-in Registration',
      description: 'Same-day guest registration and front-desk setup',
      quantity: 1,
      unitPrice: 18,
    },
  ]

  if (extraGuests > 0) {
    items.push({
      id: 'additional-guests',
      name: 'Additional Guest Charge',
      description: 'Extra guest occupancy added to the walk-in booking',
      quantity: extraGuests,
      unitPrice: 24,
    })
  }

  items.push(...reservationServices.no_booking)

  return createInvoice(
    items,
    `Generated from the HOS walk-in room selection flow for ${customer.guestCount} guest${customer.guestCount === 1 ? '' : 's'}.`,
  )
}

export const createRecoveryInvoice = (mode: RecoveryMode) =>
  createInvoice(
    recoveryServices[mode],
    mode === 'lost_card'
      ? 'Replacement credentials require payment before issuance.'
      : 'No payment due for passcode retrieval.',
  )

export const lookupRecoveryAccount = (
  mode: RecoveryMode,
  payload: RecoveryLookupInput,
): RecoveryResult => {
  const joined = `${payload.firstName}${payload.lastName}${payload.email}${payload.phone}${payload.bookingReference}`.toLowerCase()
  const found = joined.includes('hos') || joined.includes('found') || /[02468]$/.test(payload.phone || payload.bookingReference)

  if (!found) {
    return {
      found: false,
      requiresPayment: false,
      message: 'We could not match those details. Please review the information or ask a staff member for help.',
      customer: null,
      invoiceItems: [],
    }
  }

  const customer = {
    firstName: payload.firstName || 'Alex',
    lastName: payload.lastName || 'Morgan',
    email: payload.email || 'alex.morgan@example.com',
    phone: payload.phone || '+1 555 010 2468',
  }

  return {
    found: true,
    requiresPayment: mode === 'lost_card',
    message:
      mode === 'lost_card'
        ? 'Account found. A replacement card fee is required before a new credential is issued.'
        : 'Account found. Your passcode is ready to be displayed.',
    customer,
    invoiceItems: recoveryServices[mode],
    existingPasscode: mode === 'forgot_passcode' ? generatePasscode() : undefined,
  }
}
