import { apiClient, type ApiRecord } from '~~/apiClient'
import type {
  CustomerDetails,
  ExistingBookingSummary,
  InvoiceData,
  InvoiceItem,
  PaymentMethod,
  RecoveryLookupInput,
  RecoveryMode,
  RecoveryResult,
  ReservationMethod,
} from '~~/types/kiosk'
import {
  createRecoveryInvoice,
  createReservationInvoiceFromDetails,
  emptyCustomerDetails,
  generatePasscode,
} from '~~/utils/mockData'

const asRecord = (value: unknown): ApiRecord | null =>
  typeof value === 'object' && value !== null && !Array.isArray(value) ? value as ApiRecord : null

const asArray = (value: unknown): unknown[] =>
  Array.isArray(value) ? value : []

const getNestedValue = (input: unknown, paths: string[][]): unknown => {
  for (const path of paths) {
    let current: unknown = input

    for (const key of path) {
      const record = asRecord(current)
      if (!record || !(key in record)) {
        current = undefined
        break
      }

      current = record[key]
    }

    if (current !== undefined && current !== null) {
      return current
    }
  }

  return undefined
}

const getString = (input: unknown, paths: string[][], fallback = ''): string => {
  const value = getNestedValue(input, paths)
  if (typeof value === 'string') return value
  if (typeof value === 'number') return `${value}`
  return fallback
}

const getNumber = (input: unknown, paths: string[][], fallback = 0): number => {
  const value = getNestedValue(input, paths)
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const parsed = Number.parseFloat(value)
    if (Number.isFinite(parsed)) return parsed
  }
  return fallback
}

const getBoolean = (input: unknown, paths: string[][]): boolean | null => {
  const value = getNestedValue(input, paths)
  if (typeof value === 'boolean') return value
  if (typeof value === 'number') return value !== 0
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase()
    if (['true', '1', 'yes', 'ok', 'success', 'found'].includes(normalized)) return true
    if (['false', '0', 'no', 'not_found', 'failed', 'error'].includes(normalized)) return false
  }
  return null
}

const findNumericToken = (input: unknown): string => {
  if (typeof input === 'string') {
    const match = input.match(/\d{6,}/)
    return match?.[0] || ''
  }

  if (typeof input === 'number' && Number.isFinite(input)) {
    return `${input}`
  }

  if (Array.isArray(input)) {
    for (const entry of input) {
      const value = findNumericToken(entry)
      if (value) return value
    }
    return ''
  }

  const record = asRecord(input)
  if (!record) return ''

  for (const value of Object.values(record)) {
    const token = findNumericToken(value)
    if (token) return token
  }

  return ''
}

const taxRate = 0.1

const summarizeTotals = (items: InvoiceItem[]) => {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
  const tax = Number((subtotal * taxRate).toFixed(2))
  const total = Number((subtotal + tax).toFixed(2))
  return { subtotal, tax, total }
}

const normalizeInvoiceItems = (response: unknown): InvoiceItem[] => {
  const sources = [
    getNestedValue(response, [['items']]),
    getNestedValue(response, [['data', 'items']]),
    getNestedValue(response, [['invoice', 'items']]),
    getNestedValue(response, [['data', 'invoice', 'items']]),
    getNestedValue(response, [['booking', 'items']]),
    getNestedValue(response, [['cart', 'items']]),
    getNestedValue(response, [['rooms']]),
    getNestedValue(response, [['data', 'rooms']]),
  ]

  for (const source of sources) {
    const items = asArray(source)
      .map((entry, index) => {
        const item = asRecord(entry)
        if (!item) return null

        const quantity = getNumber(item, [['quantity'], ['qty'], ['count']], 1)
        const unitPrice = getNumber(item, [['unitPrice'], ['price'], ['amount'], ['total']], 0)
        const name = getString(item, [['name'], ['title'], ['description']], `Item ${index + 1}`)
        const description = getString(item, [['description'], ['subtitle'], ['title']], '')

        return {
          id: getString(item, [['id'], ['token'], ['roomId']], `item-${index + 1}`),
          name,
          description,
          quantity,
          unitPrice,
        } satisfies InvoiceItem
      })
      .filter((item): item is InvoiceItem => Boolean(item))

    if (items.length > 0) {
      return items
    }
  }

  return []
}

export const ensureApiClientContext = (locale = 'en') => {
  apiClient.setAppLocale(locale)

  if (import.meta.client) {
    apiClient.setDomain(window.location.hostname)
  }
}

export const initializeKioskApi = async (locale = 'en') => {
  ensureApiClientContext(locale)

  try {
    await apiClient.getHomeData()
  }
  catch (error) {
    console.warn('Failed to initialize kiosk API context.', error)
  }
}

export const buildReservationPayload = (
  method: ReservationMethod,
  customer: CustomerDetails,
): ApiRecord => ({
  reservationMethod: method,
  firstName: customer.firstName,
  lastName: customer.lastName,
  email: customer.email,
  phone: customer.phone,
  dateOfBirth: customer.dateOfBirth,
  roomType: customer.roomType,
  guestCount: customer.guestCount,
  specialRequests: customer.specialRequests,
  address: customer.address,
  city: customer.city,
  postalCode: customer.postalCode,
  country: customer.country,
})

export const getDefaultWalkInDates = () => {
  const checkIn = new Date()
  const checkOut = new Date(checkIn)
  checkOut.setDate(checkOut.getDate() + 1)

  const toDateOnly = (value: Date) => value.toISOString().slice(0, 10)

  return {
    checkIn: toDateOnly(checkIn),
    checkOut: toDateOnly(checkOut),
  }
}

export const extractHouseTokenFromLink = (link: string) => {
  if (!link) return ''

  try {
    const url = new URL(link, 'https://hosbooking.local')
    return url.searchParams.get('id') || ''
  }
  catch {
    return ''
  }
}

export const pickWalkInRoomFromApi = (
  rooms: unknown,
  preferredRoomType: string,
  guestCount: number,
) => {
  const roomList = asArray(rooms)
    .map(entry => asRecord(entry))
    .filter((room): room is ApiRecord => Boolean(room))

  if (!roomList.length) return null

  const normalizedPreference = preferredRoomType.trim().toLowerCase()
  const preferenceTokens = normalizedPreference
    .split(/[^a-z0-9]+/i)
    .map(token => token.trim())
    .filter(Boolean)

  const candidates = roomList
    .filter((room) => {
      const maxGuests = getNumber(room, [['maximumGuest'], ['maximumAdults']], 0)
      const availableRooms = getNumber(room, [['availableRooms'], ['remainingRooms'], ['totalRooms']], 0)
      return availableRooms > 0 && (maxGuests <= 0 || maxGuests >= guestCount)
    })
    .sort((left, right) => {
      const leftName = getString(left, [['name']], '').toLowerCase()
      const rightName = getString(right, [['name']], '').toLowerCase()
      const leftScore = preferenceTokens.reduce((score, token) => score + (leftName.includes(token) ? 1 : 0), 0)
      const rightScore = preferenceTokens.reduce((score, token) => score + (rightName.includes(token) ? 1 : 0), 0)

      if (leftScore !== rightScore) return rightScore - leftScore

      const leftPrice = getNumber(left, [['ratePlans', '0', 'price'], ['calenderPrice']], Number.MAX_SAFE_INTEGER)
      const rightPrice = getNumber(right, [['ratePlans', '0', 'price'], ['calenderPrice']], Number.MAX_SAFE_INTEGER)
      return leftPrice - rightPrice
    })

  return candidates[0] || roomList[0] || null
}

export const buildWalkInAddToCartPayload = (
  roomInput: unknown,
  houseId: string,
  checkIn: string,
  checkOut: string,
  guestCount: number,
): ApiRecord | null => {
  const room = asRecord(roomInput)
  if (!room) return null

  const ratePlan = asRecord(asArray(room.ratePlans)[0])
  if (!ratePlan) return null

  const adults = Math.max(1, guestCount)
  const children = 0
  const taxPercentage = getString(ratePlan, [['taxPercentage']], '10')

  return {
    taxPercentage,
    checkIn,
    checkOut,
    houseId,
    room: {
      id: getString(room, [['id']]),
      name: getString(room, [['name']]),
      roomType: getString(room, [['roomType']], '1'),
      maximumGuest: getString(room, [['maximumGuest']], `${guestCount}`),
      maximumAdults: getString(room, [['maximumAdults']], `${guestCount}`),
      maximumChildren: getString(room, [['maximumChildren']], '0'),
    },
    plan: {
      id: getString(ratePlan, [['id']]),
      name: getString(ratePlan, [['name']]),
      price: getNumber(ratePlan, [['price']], 0),
      pricing: asRecord(getNestedValue(ratePlan, [['pricing']])) ?? { '1': getNumber(ratePlan, [['price']], 0) },
      mealCode: getString(ratePlan, [['mealCode']]),
      meal: getString(ratePlan, [['meal']]),
      policyCode: getString(ratePlan, [['policyCode']]),
      policy: getString(ratePlan, [['policy']]),
      cancelDays: getString(ratePlan, [['cancelDays']], '0'),
      minimumStay: getString(ratePlan, [['minimumStay']], '1'),
      frontForm: {
        planId: getString(ratePlan, [['id']]),
        adults,
        children,
        childrenAges: [],
      },
    },
    adults,
    children,
    childrenAges: [],
  }
}

export const normalizeCartRoomForWalkIn = (input: unknown): ApiRecord | null => {
  const room = asRecord(input)
  if (!room) return null

  const plan = asRecord(getNestedValue(room, [['plan']])) ?? {}
  const frontForm = asRecord(getNestedValue(plan, [['frontForm']])) ?? {}

  const normalizeAgeObjects = (ages: unknown) =>
    asArray(ages).map((age) => {
      if (typeof age === 'string' || typeof age === 'number') {
        return { age: `${age}` }
      }

      const entry = asRecord(age)
      return { age: getString(entry, [['age']], '') }
    })

  return {
    ...room,
    childrenAges: normalizeAgeObjects(room.childrenAges),
    articles: asArray(room.articles),
    plan: {
      ...plan,
      price: getString(plan, [['price']], '0'),
      frontForm: {
        ...frontForm,
        childrenAges: normalizeAgeObjects(frontForm.childrenAges),
      },
    },
  }
}

export const normalizeCartRoomForPricing = (input: unknown): ApiRecord | null => {
  const room = asRecord(input)
  if (!room) return null

  const plan = asRecord(getNestedValue(room, [['plan']])) ?? {}
  const frontForm = asRecord(getNestedValue(plan, [['frontForm']])) ?? {}
  const normalizeAgeObjects = (ages: unknown) =>
    asArray(ages).map((age) => {
      if (typeof age === 'string' || typeof age === 'number') {
        return { age: `${age}` }
      }

      const entry = asRecord(age)
      return { age: getString(entry, [['age']], '') }
    })

  return {
    roomType: getString(room, [['roomType']]),
    houseId: getString(room, [['houseId']]),
    categoryId: getString(room, [['categoryId']]),
    roomId: getNumber(room, [['roomId']], 0),
    number: getString(room, [['number']]),
    name: getString(room, [['name']]),
    adults: getNumber(room, [['adults']], 1),
    children: getNumber(room, [['children']], 0),
    roomAmount: getNumber(room, [['roomAmount']], 0),
    taxPercentage: getString(room, [['taxPercentage']], '0'),
    articleAmount: getNumber(room, [['articleAmount']], 0),
    totalAmount: getNumber(room, [['totalAmount']], 0),
    articles: asArray(room.articles),
    childrenRates: asRecord(getNestedValue(room, [['childrenRates']])) ?? {},
    childrenAges: normalizeAgeObjects(room.childrenAges),
    plan: {
      ...plan,
      price: getNumber(plan, [['price']], 0),
      pricing: asRecord(getNestedValue(plan, [['pricing']])) ?? {},
      mealCode: getString(plan, [['mealCode']]),
      meal: getString(plan, [['meal']]),
      policyCode: getString(plan, [['policyCode']]),
      policy: getString(plan, [['policy']]),
      cancelDays: getString(plan, [['cancelDays']], '0'),
      minimumStay: getString(plan, [['minimumStay']], '1'),
      frontForm: {
        planId: getString(frontForm, [['planId']], getString(plan, [['id']])),
        adults: getNumber(frontForm, [['adults']], 1),
        children: getNumber(frontForm, [['children']], 0),
        childrenAges: normalizeAgeObjects(frontForm.childrenAges),
      },
    },
  }
}

export const mapArticlesToWalkInArticles = (
  articles: unknown,
  roomId: number | string,
  houseId: string,
): ApiRecord[] =>
  asArray(articles)
    .map((entry) => {
      const article = asRecord(entry)
      if (!article) return null

      return {
        id: getString(article, [['id']]),
        name: getString(article, [['name']]),
        roomNumber: getString(article, [['roomNumber']], ''),
        roomId: getNumber(article, [['roomId']], Number(roomId) || 0),
        rate: getString(article, [['rate']], '0'),
        rateType: getString(article, [['rateType']], '1'),
        articlePrice: getNumber(article, [['articlePrice']], 0),
        priceToRemoveFromRoom: getNumber(article, [['priceToRemoveFromRoom']], 0),
        qty: getNumber(article, [['qty']], 1),
        auto: getString(article, [['auto']], '1'),
        taxPercentage: getString(article, [['taxPercentage']], '0'),
        type: getString(article, [['type']], '1'),
        applyToAdult: getString(article, [['applyToAdult']], '0'),
        applyToChild: getString(article, [['applyToChild']], '0'),
        houseId,
        roomCategoryId: getString(article, [['roomCategoryId']], '0'),
        priceInRoom: getString(article, [['priceInRoom']], '0'),
        priceInfo: getString(article, [['priceInfo']], ''),
      }
    })
    .filter((article): article is ApiRecord => Boolean(article))

export const buildRecoveryPayload = (
  mode: RecoveryMode,
  lookup: RecoveryLookupInput,
): ApiRecord => ({
  recoveryMode: mode,
  firstName: lookup.firstName,
  lastName: lookup.lastName,
  email: lookup.email,
  phone: lookup.phone,
  bookingReference: lookup.bookingReference,
})

export const normalizeInvoiceFromApi = (
  response: unknown,
  method: ReservationMethod,
  customer: CustomerDetails,
): InvoiceData => {
  const fallbackInvoice = createReservationInvoiceFromDetails(method, customer)
  const items = normalizeInvoiceItems(response)

  if (!items.length) {
    return fallbackInvoice
  }

  const totals = summarizeTotals(items)

  return {
    invoiceNumber: getString(
      response,
      [['invoiceNumber'], ['data', 'invoiceNumber'], ['invoice', 'invoiceNumber'], ['referenceNumber'], ['data', 'referenceNumber']],
      fallbackInvoice.invoiceNumber,
    ),
    issueDate: getString(
      response,
      [['issueDate'], ['data', 'issueDate'], ['invoice', 'issueDate'], ['createdAt'], ['data', 'createdAt']],
      new Date().toISOString(),
    ),
    taxRate,
    subtotal: getNumber(response, [['subtotal'], ['data', 'subtotal'], ['invoice', 'subtotal']], totals.subtotal),
    tax: getNumber(response, [['tax'], ['data', 'tax'], ['invoice', 'tax']], totals.tax),
    total: getNumber(response, [['total'], ['data', 'total'], ['invoice', 'total'], ['price']], totals.total),
    items,
    note: getString(
      response,
      [['note'], ['data', 'note'], ['invoice', 'note'], ['message']],
      fallbackInvoice.note,
    ),
  }
}

export const normalizeInvoiceFromBookingSummary = (
  summary: ExistingBookingSummary,
  customer: CustomerDetails,
): InvoiceData => {
  const fallbackInvoice = createReservationInvoiceFromDetails('online', customer)
  const detail = asRecord(getNestedValue(summary.raw, [['detail', 'detail']])) ?? {}
  const reservation = asRecord(getNestedValue(detail, [['reservation']])) ?? {}
  const amount = asRecord(getNestedValue(reservation, [['amount']])) ?? {}

  const roomAmount = getNumber(amount, [['room']], 0)
  const articleAmount = getNumber(amount, [['article']], 0)
  const insuranceAmount = getNumber(amount, [['insurance']], 0)
  const paidAmount = getNumber(amount, [['realPaid'], ['paid']], 0)
  const totalAmount = getNumber(amount, [['total']], roomAmount + articleAmount + insuranceAmount)
  const dueAmount = getNumber(amount, [['balance']], Math.max(0, totalAmount - paidAmount))

  const items: InvoiceItem[] = []

  if (roomAmount > 0) {
    items.push({
      id: 'reservation-room',
      name: summary.roomName || customer.roomType || 'Room charge',
      description: `Stay from ${summary.arrivalDate || reservation.checkIn || 'check-in'} to ${summary.departureDate || reservation.checkOut || 'check-out'}`,
      quantity: 1,
      unitPrice: roomAmount,
    })
  }

  if (articleAmount > 0) {
    items.push({
      id: 'reservation-articles',
      name: 'Articles and extras',
      description: 'Additional services attached to the reservation',
      quantity: 1,
      unitPrice: articleAmount,
    })
  }

  if (insuranceAmount > 0) {
    items.push({
      id: 'reservation-insurance',
      name: 'Insurance',
      description: 'Insurance amount attached to the reservation',
      quantity: 1,
      unitPrice: insuranceAmount,
    })
  }

  if (dueAmount > 0 && !items.length) {
    items.push({
      id: 'reservation-balance',
      name: 'Outstanding reservation balance',
      description: 'Open amount from the existing reservation',
      quantity: 1,
      unitPrice: dueAmount,
    })
  }

  if (!items.length) {
    return {
      ...fallbackInvoice,
      invoiceNumber: getString(
        reservation,
        [['referenceNumber'], ['invoice', 'number']],
        fallbackInvoice.invoiceNumber,
      ),
      total: totalAmount || fallbackInvoice.total,
      subtotal: totalAmount || fallbackInvoice.subtotal,
      tax: 0,
      taxRate: 0,
      note: 'Prepared from the reservation returned by HOSBooking.',
    }
  }

  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
  const invoiceTotal = totalAmount || subtotal

  return {
    invoiceNumber: getString(
      reservation,
      [['referenceNumber'], ['invoice', 'number']],
      fallbackInvoice.invoiceNumber,
    ),
    issueDate: getString(
      reservation,
      [['madeOn'], ['invoice', 'date'], ['createdAt']],
      new Date().toISOString(),
    ),
    taxRate: 0,
    subtotal,
    tax: 0,
    total: invoiceTotal,
    items,
    note: dueAmount > 0
      ? 'Prepared from the current outstanding reservation balance.'
      : 'Prepared from the reservation returned by HOSBooking.',
  }
}

export const normalizeRecoveryResultFromApi = (
  response: unknown,
  mode: RecoveryMode,
  lookup: RecoveryLookupInput,
): RecoveryResult => {
  const status = getString(response, [['status'], ['data', 'status']], '').toLowerCase()
  const foundFlag = getNestedValue(response, [['found']])
  const found = typeof foundFlag === 'boolean'
    ? foundFlag
    : !['', 'error', 'not_found', 'failed'].includes(status)

  if (!found) {
    return {
      found: false,
      requiresPayment: false,
      message: getString(
        response,
        [['message'], ['data', 'message']],
        'We could not match those details. Please review the information or ask a staff member for help.',
      ),
      customer: null,
      invoiceItems: [],
    }
  }

  const customerSource = asRecord(getNestedValue(response, [['customer']]))
    ?? asRecord(getNestedValue(response, [['data', 'customer']]))
    ?? asRecord(getNestedValue(response, [['reservation']]))
    ?? asRecord(getNestedValue(response, [['data', 'reservation']]))
    ?? {}

  const customer: Partial<CustomerDetails> = {
    ...emptyCustomerDetails(),
    firstName: getString(customerSource, [['firstName'], ['firstname']], lookup.firstName || 'Guest'),
    lastName: getString(customerSource, [['lastName'], ['lastname']], lookup.lastName),
    email: getString(customerSource, [['email']], lookup.email),
    phone: getString(customerSource, [['phone'], ['mobile']], lookup.phone),
  }

  return {
    found: true,
    requiresPayment: mode === 'lost_card',
    message: getString(
      response,
      [['message'], ['data', 'message']],
      mode === 'lost_card'
        ? 'Account found. A replacement card fee is required before a new credential is issued.'
        : 'Account found. Your passcode is ready to be displayed.',
    ),
    customer,
    invoiceItems: createRecoveryInvoice(mode).items,
    existingPasscode: getString(
      response,
      [['passcode'], ['data', 'passcode'], ['reservation', 'passcode'], ['data', 'reservation', 'passcode']],
      mode === 'forgot_passcode' ? generatePasscode() : '',
    ) || undefined,
  }
}

export const normalizePaymentPasscode = (response: unknown) =>
  getString(
    response,
    [['passcode'], ['data', 'passcode'], ['reservation', 'passcode'], ['data', 'reservation', 'passcode']],
    generatePasscode(),
  )

export const hasLookupError = (response: unknown) =>
  getBoolean(
    response,
    [
      ['error'],
      ['data', 'error'],
      ['reservation', 'error'],
      ['data', 'reservation', 'error'],
    ],
  ) === true

export const extractReservationIdFromLookup = (response: unknown) =>
  getString(
    response,
    [
      ['code'],
      ['reservationId'],
      ['id'],
      ['data', 'code'],
      ['data', 'reservationId'],
      ['data', 'id'],
      ['reservation', 'code'],
      ['reservation', 'id'],
      ['reservation', 'reservationId'],
      ['data', 'reservation', 'code'],
      ['data', 'reservation', 'id'],
      ['data', 'reservation', 'reservationId'],
      ['booking', 'code'],
      ['booking', 'id'],
      ['booking', 'reservationId'],
      ['data', 'booking', 'code'],
      ['data', 'booking', 'id'],
      ['data', 'booking', 'reservationId'],
      ['result', 'code'],
      ['result', 'id'],
      ['result', 'reservationId'],
      ['data', 'result', 'code'],
      ['data', 'result', 'id'],
      ['data', 'result', 'reservationId'],
    ],
    '',
  )

export const normalizeExistingBookingFromApi = (
  response: unknown,
  bookingId: string,
): ExistingBookingSummary => {
  const detailEnvelope = asRecord(getNestedValue(response, [['detail']])) ?? asRecord(response) ?? {}
  const detailSource = asRecord(getNestedValue(detailEnvelope, [['detail']])) ?? detailEnvelope
  const lookupSource = asRecord(getNestedValue(response, [['lookup']])) ?? asRecord(response) ?? {}
  const topLevelError = getBoolean(response, [['error'], ['detail', 'error']])
  const found = getBoolean(response, [['found'], ['success'], ['data', 'found'], ['data', 'success']])
  const status = getString(
    detailSource,
    [['status'], ['data', 'status'], ['reservation', 'status'], ['data', 'reservation', 'status']],
    '',
  )
  const reservationSource = asRecord(getNestedValue(detailSource, [['reservation']]))
    ?? asRecord(getNestedValue(detailSource, [['data', 'reservation']]))
    ?? detailSource
    ?? {}
  const customerSource = asRecord(getNestedValue(detailSource, [['customer']]))
    ?? asRecord(getNestedValue(detailSource, [['data', 'customer']]))
    ?? asRecord(getNestedValue(reservationSource, [['customer']]))
    ?? reservationSource

  const firstName = getString(customerSource, [['firstName'], ['firstname'], ['guestFirstName']], '')
  const lastName = getString(customerSource, [['lastName'], ['lastname'], ['guestLastName']], '')
  const guestName = [firstName, lastName].filter(Boolean).join(' ').trim()
  const reservationId = getString(
    reservationSource,
    [['id'], ['reservationId']],
    getString(
      lookupSource,
      [
        ['code'],
        ['reservationId'],
        ['id'],
        ['data', 'code'],
        ['data', 'reservationId'],
        ['data', 'id'],
        ['reservation', 'code'],
        ['reservation', 'id'],
        ['reservation', 'reservationId'],
        ['data', 'reservation', 'code'],
        ['data', 'reservation', 'id'],
        ['data', 'reservation', 'reservationId'],
      ],
      '',
    ),
  )
  const referenceNumber = getString(
    reservationSource,
    [['referenceNumber'], ['bookingId']],
    getString(lookupSource, [['referenceNumber'], ['bookingId']], bookingId),
  )

  const normalizedFound = topLevelError === false
    || (found ?? false)
    || Boolean(reservationId)
    || Boolean(guestName)
    || Boolean(status && !['error', 'failed', 'not_found'].includes(status.toLowerCase()))

  return {
    found: normalizedFound,
    bookingId: getString(
      reservationSource,
      [['referenceNumber'], ['bookingId']],
      referenceNumber || bookingId,
    ),
    reservationId,
    status: status || (normalizedFound ? 'Found' : 'Not found'),
    guestName: guestName || getString(customerSource, [['name']], 'Guest'),
    email: getString(customerSource, [['email'], ['secondaryEmail']], ''),
    phone: getString(customerSource, [['phone'], ['mobile'], ['contactNumber']], ''),
    roomName: getString(
      detailSource,
      [['roomName'], ['reservation', 'roomName'], ['room', 'name'], ['data', 'room', 'name'], ['rooms', '0', 'category']],
      getString(asArray(detailSource.rooms)[0], [['category']], ''),
    ),
    arrivalDate: getString(
      reservationSource,
      [['checkIn'], ['arrivalDate']],
      '',
    ),
    departureDate: getString(
      reservationSource,
      [['checkOut'], ['departureDate']],
      '',
    ),
    total: (() => {
      const total = getNumber(
        reservationSource,
        [['total'], ['price'], ['amount', 'total'], ['amount', 'balance']],
        Number.NaN,
      )
      return Number.isFinite(total) ? total : null
    })(),
    raw: asRecord(response),
  }
}

export const bookingSummaryToCustomerDetails = (
  summary: ExistingBookingSummary,
  current: CustomerDetails,
): CustomerDetails => {
  const rawDetail = asRecord(getNestedValue(summary.raw, [['detail', 'detail']])) ?? {}
  const rawReservation = asRecord(getNestedValue(rawDetail, [['reservation']])) ?? {}
  const rawCustomer = asRecord(getNestedValue(rawDetail, [['customer']]))
    ?? asRecord(getNestedValue(rawReservation, [['customer']]))
    ?? {}

  const summaryNameParts = summary.guestName.split(' ').filter(Boolean)
  const [summaryFirstName = '', ...summaryLastNameParts] = summaryNameParts
  const summaryLastName = summaryLastNameParts.join(' ')

  const firstName = getString(rawCustomer, [['firstName'], ['firstname']], summaryFirstName)
  const lastName = getString(rawCustomer, [['lastName'], ['lastname']], summaryLastName)
  const roomName = getString(
    rawReservation,
    [['roomType'], ['roomName']],
    summary.roomName,
  )

  return {
    ...current,
    title: current.title || getString(rawCustomer, [['title']], ''),
    company: current.company || getString(rawCustomer, [['company']], ''),
    firstName: current.firstName || firstName,
    lastName: current.lastName || lastName,
    email: current.email || getString(rawCustomer, [['email'], ['secondaryEmail']], summary.email),
    secondaryEmail: current.secondaryEmail || getString(rawCustomer, [['secondaryEmail']], ''),
    dialCode: current.dialCode || getString(rawCustomer, [['dialCode']], ''),
    phone: current.phone || getString(rawCustomer, [['phone'], ['mobile'], ['contactNumber']], summary.phone),
    dateOfBirth: current.dateOfBirth || getString(rawCustomer, [['dob'], ['dateOfBirth']], ''),
    roomType: current.roomType || roomName,
    address: current.address || getString(rawCustomer, [['street'], ['address']], ''),
    city: current.city || getString(rawCustomer, [['city']], ''),
    postalCode: current.postalCode || getString(rawCustomer, [['postalCode']], ''),
    country: current.country || getString(rawCustomer, [['countryName'], ['country']], ''),
    state: current.state || getString(rawCustomer, [['state']], ''),
    province: current.province || getString(rawCustomer, [['province']], ''),
    uid: current.uid || getString(rawCustomer, [['uid']], ''),
  }
}
