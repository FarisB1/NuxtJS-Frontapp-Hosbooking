import { defineStore } from 'pinia'
import { apiClient } from '~~/apiClient'
import type {
  CustomerDetails,
  ExistingBookingSummary,
  InvoiceData,
  PaymentSnapshot,
  PaymentMethod,
  PaymentStatus,
  RecoveryLookupInput,
  RecoveryMode,
  ReservationMethod,
  LanguageCode,
  WalkInSearchState,
} from '~~/types/kiosk'
import {
  createRecoveryInvoice,
  createReservationInvoiceFromDetails,
  emptyCustomerDetails,
  emptyRecoveryLookup,
  generatePasscode,
  recoveryModeLabels,
  reservationMethodLabels,
} from '~~/utils/mockData'
import {
  buildRecoveryPayload,
  buildWalkInAddToCartPayload,
  bookingSummaryToCustomerDetails,
  buildReservationPayload,
  ensureApiClientContext,
  extractHouseTokenFromLink,
  extractReservationIdFromLookup,
  getDefaultWalkInDates,
  hasLookupError,
  initializeKioskApi,
  mapArticlesToWalkInArticles,
  normalizeCartRoomForWalkIn,
  normalizeCartRoomForPricing,
  normalizeExistingBookingFromApi,
  normalizeInvoiceFromApi,
  normalizeInvoiceFromBookingSummary,
  normalizeRecoveryResultFromApi,
  pickWalkInRoomFromApi,
} from '~~/utils/apiAdapter'

export const useKioskStore = defineStore('kiosk', () => {
  const language = ref<LanguageCode>('en')
  const selectedReservationMethod = ref<ReservationMethod | null>(null)
  const recoveryMode = ref<RecoveryMode | null>(null)
  const customerDetails = ref<CustomerDetails>(emptyCustomerDetails())
  const recoveryLookup = ref<RecoveryLookupInput>(emptyRecoveryLookup())
  const invoice = ref<InvoiceData | null>(null)
  const paymentMethod = ref<PaymentMethod | null>(null)
  const paymentStatus = ref<PaymentStatus>('idle')
  const passcode = ref('')
  const flowCompleted = ref(false)
  const bookingLookupId = ref('')
  const existingBooking = ref<ExistingBookingSummary | null>(null)
  const walkInSearch = ref<WalkInSearchState>({
    houseId: '158',
    ...getDefaultWalkInDates(),
    adults: 1,
    children: 0,
    rooms: 1,
  })
  const walkInHouses = ref<Array<Record<string, unknown>>>([])
  const walkInSelectedHouse = ref<Record<string, unknown> | null>(null)
  const walkInHouseToken = ref('')
  const walkInRooms = ref<Array<Record<string, unknown>>>([])
  const walkInSelectedRoom = ref<Record<string, unknown> | null>(null)
  const walkInCartRoom = ref<Record<string, unknown> | null>(null)
  const walkInAvailableArticles = ref<Array<Record<string, unknown>>>([])
  const walkInSelectedArticleIds = ref<string[]>([])
  const apiError = ref('')
  const isPreparingInvoice = ref(false)
  const isRecoveringAccount = ref(false)
  const isProcessingPayment = ref(false)
  const isSearchingBooking = ref(false)
  const isLoadingWalkInAvailability = ref(false)
  const isLoadingWalkInHouse = ref(false)
  const isPreparingWalkInQuote = ref(false)

  const isRecoveryFlow = computed(() => Boolean(recoveryMode.value))
  const reservationLabel = computed(() =>
    selectedReservationMethod.value ? reservationMethodLabels[selectedReservationMethod.value] : 'Not selected',
  )
  const recoveryLabel = computed(() =>
    recoveryMode.value ? recoveryModeLabels[recoveryMode.value] : 'Not selected',
  )

  const progressSteps = computed(() => {
    if (recoveryMode.value) {
      return ['Welcome', 'Recovery', 'Invoice', 'Payment', 'Complete']
    }

    if (selectedReservationMethod.value === 'online' && existingBooking.value) {
      return ['Welcome', 'Booking', 'Details', 'Invoice', 'Payment', 'Reservation']
    }

    if (selectedReservationMethod.value === 'no_booking') {
      return ['Welcome', 'Details', 'Hotels', 'Rooms', 'Invoice', 'Payment', 'Reservation']
    }

    return ['Welcome', 'Details', 'Invoice', 'Payment', 'Complete']
  })

  const getStepIndex = (path: string) => {
    if (selectedReservationMethod.value === 'no_booking') {
      if (path === '/details') return 1
      if (path === '/availability') return 2
      if (path === '/house') return 3
      if (path === '/invoice') return 4
      if (path.startsWith('/payment')) return 5
      if (path === '/booking') return 6
    }

    if (path === '/booking') return 1
    if (selectedReservationMethod.value === 'online' && existingBooking.value) {
      if (path === '/booking') return flowCompleted.value ? 5 : 1
      if (path === '/details') return 2
      if (path === '/invoice') return 3
      if (path.startsWith('/payment')) return 4
      if (path === '/check-in') return 5
      if (path === '/success') return 5
    }
    if (path === '/details' || path === '/recovery') return 1
    if (path === '/invoice') return 2
    if (path.startsWith('/payment')) return 3
    if (path === '/success') return 4
    return 0
  }

  const selectReservationMethod = (method: ReservationMethod) => {
    apiError.value = ''
    recoveryMode.value = null
    selectedReservationMethod.value = method
    customerDetails.value = emptyCustomerDetails()
    if (method !== 'online') {
      existingBooking.value = null
      bookingLookupId.value = ''
    }
    invoice.value = null
    paymentStatus.value = 'idle'
    paymentMethod.value = null
    passcode.value = ''
    flowCompleted.value = false
    walkInSearch.value = {
      houseId: walkInSearch.value.houseId || '158',
      ...getDefaultWalkInDates(),
      adults: 1,
      children: 0,
      rooms: 1,
    }
    walkInHouses.value = []
    walkInSelectedHouse.value = null
    walkInHouseToken.value = ''
    walkInRooms.value = []
    walkInSelectedRoom.value = null
    walkInCartRoom.value = null
    walkInAvailableArticles.value = []
    walkInSelectedArticleIds.value = []
  }

  const selectRecoveryMode = (mode: RecoveryMode) => {
    apiError.value = ''
    selectedReservationMethod.value = null
    recoveryMode.value = mode
    invoice.value = null
    paymentStatus.value = 'idle'
    paymentMethod.value = null
    passcode.value = ''
    flowCompleted.value = false
  }

  const updateCustomerDetails = (details: CustomerDetails) => {
    customerDetails.value = { ...details }
  }

  const updateRecoveryLookup = (lookup: RecoveryLookupInput) => {
    recoveryLookup.value = { ...lookup }
  }

  const updateBookingLookupId = (value: string) => {
    bookingLookupId.value = value
  }

  const updateWalkInSearch = (value: Partial<WalkInSearchState>) => {
    walkInSearch.value = {
      ...walkInSearch.value,
      ...value,
    }
  }

  const clearApiError = () => {
    apiError.value = ''
  }

  const syncApiContext = () => {
    ensureApiClientContext(language.value)
  }

  const bootstrapApi = async () => {
    await initializeKioskApi(language.value)
  }

  const searchExistingBooking = async () => {
    const trimmedBookingId = bookingLookupId.value.trim()
    if (!trimmedBookingId) return null

    clearApiError()
    syncApiContext()
    isSearchingBooking.value = true
    existingBooking.value = null
    customerDetails.value = emptyCustomerDetails()
    invoice.value = null

    try {
      const lookupResponse = await apiClient.findReservation(trimmedBookingId)
      if (hasLookupError(lookupResponse)) {
        apiError.value = 'Please enter a correct Booking ID.'
        return null
      }

      const reservationId = extractReservationIdFromLookup(lookupResponse)

      if (!reservationId) {
        apiError.value = 'We found the booking lookup response, but no reservation ID was returned.'
        return null
      }

      const detailResponse = await apiClient.bookingDetail(reservationId, 'fullView')
      const summary = normalizeExistingBookingFromApi({
        lookup: lookupResponse,
        detail: detailResponse,
      }, trimmedBookingId)

      if (!summary.found) {
        apiError.value = 'No booking was found for that Booking ID.'
        return null
      }

      selectedReservationMethod.value = 'online'
      existingBooking.value = summary
      customerDetails.value = bookingSummaryToCustomerDetails(summary, emptyCustomerDetails())
      return summary
    }
    catch (error) {
      apiError.value = error instanceof Error ? error.message : 'Failed to search for the booking.'
      return null
    }
    finally {
      isSearchingBooking.value = false
    }
  }

  const prepareReservationInvoice = async () => {
    if (!selectedReservationMethod.value) return

    clearApiError()
    syncApiContext()
    isPreparingInvoice.value = true

    try {
      if (selectedReservationMethod.value === 'online' && existingBooking.value) {
        invoice.value = normalizeInvoiceFromBookingSummary(existingBooking.value, customerDetails.value)
      }
      else {
        const payload = buildReservationPayload(selectedReservationMethod.value, customerDetails.value)
        const response = selectedReservationMethod.value === 'no_booking'
          ? await apiClient.makeWalkIn(payload)
          : await apiClient.calculatePrice(payload)

        invoice.value = normalizeInvoiceFromApi(response, selectedReservationMethod.value, customerDetails.value)
      }
    }
    catch (error) {
      apiError.value = error instanceof Error ? error.message : 'Failed to prepare the invoice.'
      invoice.value = createReservationInvoiceFromDetails(selectedReservationMethod.value, customerDetails.value)
    }
    finally {
      isPreparingInvoice.value = false
    }
  }

  const loadWalkInAvailability = async () => {
    if (selectedReservationMethod.value !== 'no_booking') return []

    clearApiError()
    syncApiContext()
    isLoadingWalkInAvailability.value = true

    try {
      const nextSearch: WalkInSearchState = {
        ...walkInSearch.value,
        adults: Math.max(1, customerDetails.value.guestCount || 1),
        children: 0,
        rooms: 1,
      }

      walkInSearch.value = nextSearch

      const availabilityResponse = await apiClient.getAvailability<{
        error?: boolean
        message?: string
        list?: Array<Record<string, unknown>>
      }>(nextSearch.checkIn, nextSearch.checkOut, 1, null)

      if (availabilityResponse.error || !Array.isArray(availabilityResponse.list) || !availabilityResponse.list.length) {
        const directHouseId = nextSearch.houseId.trim()

        if (directHouseId) {
          walkInHouses.value = [{
            id: directHouseId,
            name: `Hotel ${directHouseId}`,
            street: '',
            city: '',
            description: 'Direct room lookup using the rooms endpoint.',
            startingPrice: null,
            directHouseId,
          }]
          apiError.value = ''
          return walkInHouses.value
        }

        apiError.value = availabilityResponse.message || 'No rooms are available for the selected dates.'
        walkInHouses.value = []
        return []
      }

      walkInHouses.value = availabilityResponse.list
      return availabilityResponse.list
    }
    catch (error) {
      apiError.value = error instanceof Error ? error.message : 'Failed to load hotel availability.'
      walkInHouses.value = []
      return []
    }
    finally {
      isLoadingWalkInAvailability.value = false
    }
  }

  const selectWalkInHouse = (house: Record<string, unknown>) => {
    walkInSelectedHouse.value = house
    walkInHouseToken.value = `${house.directHouseId || extractHouseTokenFromLink(`${house.link || ''}`)}`
    walkInRooms.value = []
    walkInSelectedRoom.value = null
    walkInCartRoom.value = null
    walkInAvailableArticles.value = []
    walkInSelectedArticleIds.value = []
  }

  const loadWalkInHouse = async () => {
    if (selectedReservationMethod.value !== 'no_booking' || !walkInHouseToken.value) return null

    clearApiError()
    syncApiContext()
    isLoadingWalkInHouse.value = true

    try {
      const search = walkInSearch.value
      const directHouseId = `${walkInSelectedHouse.value.directHouseId || ''}`.trim()

      let houseResponse: { error?: boolean, message?: string, house?: Record<string, unknown>, images?: unknown[] } = {}
      let apiHouseId = directHouseId

      if (!directHouseId) {
        houseResponse = await apiClient.getHouse<{ error?: boolean, message?: string, house?: Record<string, unknown>, images?: unknown[] }>(
          walkInHouseToken.value,
          search.checkIn,
          search.checkOut,
          null,
        )

        apiHouseId = `${(houseResponse.house as Record<string, unknown> | undefined)?.id || ''}`

        if (!apiHouseId) {
          apiError.value = houseResponse.message || 'The backend did not return a usable house identifier.'
          return null
        }
      }

      const roomsResponse = await apiClient.getRooms<{
        error?: boolean
        message?: string
        rooms?: Array<Record<string, unknown>>
        urls?: Record<string, unknown>
      }>(
        apiHouseId,
        walkInHouseToken.value,
        search.checkIn,
        search.checkOut,
        `${search.adults}`,
        '1',
        null,
      )

      if (roomsResponse.error || !Array.isArray(roomsResponse.rooms) || !roomsResponse.rooms.length) {
        apiError.value = roomsResponse.message || 'No rooms were returned for this walk-in request.'
        walkInRooms.value = []
        return null
      }

      walkInSelectedHouse.value = {
        ...(walkInSelectedHouse.value || {}),
        apiHouseId,
        house: houseResponse.house || walkInSelectedHouse.value,
        images: Array.isArray(houseResponse.images) ? houseResponse.images : [],
      }
      walkInRooms.value = roomsResponse.rooms
      return {
        house: walkInSelectedHouse.value,
        rooms: roomsResponse.rooms,
      }
    }
    catch (error) {
      apiError.value = error instanceof Error ? error.message : 'Failed to load rooms for the selected hotel.'
      return null
    }
    finally {
      isLoadingWalkInHouse.value = false
    }
  }

  const prepareWalkInQuote = async (room: Record<string, unknown>) => {
    if (selectedReservationMethod.value !== 'no_booking' || !walkInSelectedHouse.value) return null

    clearApiError()
    syncApiContext()
    isPreparingWalkInQuote.value = true

    try {
      const apiHouseId = `${walkInSelectedHouse.value.apiHouseId || ''}`
      const guestCount = Math.max(1, customerDetails.value.guestCount || 1)

      const addToCartPayload = buildWalkInAddToCartPayload(
        room,
        apiHouseId,
        walkInSearch.value.checkIn,
        walkInSearch.value.checkOut,
        guestCount,
      )

      if (!addToCartPayload) {
        apiError.value = 'The selected room could not be prepared for booking.'
        return null
      }

      const cartResponse = await apiClient.addToCart<{
        error?: boolean
        message?: string
        room?: Record<string, unknown>
      }>(addToCartPayload)

      if (cartResponse.error || !cartResponse.room) {
        apiError.value = cartResponse.message || 'Failed to prepare the walk-in room.'
        return null
      }

      const pricingRoom = normalizeCartRoomForPricing(cartResponse.room)
      const walkInRoom = normalizeCartRoomForWalkIn(cartResponse.room)
      if (!walkInRoom || !pricingRoom) {
        apiError.value = 'The backend cart response could not be turned into a walk-in quote.'
        return null
      }

      const pricingResponse = await apiClient.calculatePrice<{
        error?: boolean
        message?: string
        buyArticles?: boolean
        articles?: Array<Record<string, unknown>>
        summary?: Record<string, unknown> | null
      }>({
        checkIn: walkInSearch.value.checkIn,
        checkOut: walkInSearch.value.checkOut,
        rooms: [pricingRoom],
      })

      if (pricingResponse.error) {
        apiError.value = pricingResponse.message || 'Failed to calculate the walk-in price.'
        return null
      }

      walkInSelectedRoom.value = room
      walkInCartRoom.value = walkInRoom
      walkInAvailableArticles.value = Array.isArray(pricingResponse.articles) ? pricingResponse.articles : []
      walkInSelectedArticleIds.value = []

      const roomAmount = Number(walkInRoom.roomAmount || 0)
      const articleAmount = Number(walkInRoom.articleAmount || 0)
      const summary = pricingResponse.summary || {}
      const summaryTotal = typeof summary.totalPrice === 'number'
        ? summary.totalPrice
        : Number.parseFloat(`${summary.totalPrice || ''}`)
      const estimatedTotal = Number.isFinite(summaryTotal)
        ? summaryTotal
        : Number(walkInRoom.totalAmount || roomAmount + articleAmount || 0)
      const lineItems = [
        {
          id: `${walkInRoom.roomId || 'room'}`,
          name: `${walkInRoom.name || room.name || 'Room'} stay`,
          description: `${walkInSearch.value.checkIn} to ${walkInSearch.value.checkOut}`,
          quantity: 1,
          unitPrice: roomAmount > 0 ? roomAmount : estimatedTotal,
        },
      ]

      if (articleAmount > 0) {
        lineItems.push({
          id: 'room-articles',
          name: 'Included room extras',
          description: 'Extras already included in the selected room offer.',
          quantity: 1,
          unitPrice: articleAmount,
        })
      }

      invoice.value = {
        invoiceNumber: `QUOTE-${walkInRoom.roomId || Date.now()}`,
        issueDate: new Date().toISOString(),
        taxRate: 0,
        subtotal: estimatedTotal,
        tax: 0,
        total: estimatedTotal,
        items: lineItems,
        note: 'Estimated from the selected room and live walk-in pricing.',
      }

      return {
        room,
        cartRoom: walkInRoom,
        articles: walkInAvailableArticles.value,
      }
    }
    catch (error) {
      apiError.value = error instanceof Error ? error.message : 'Failed to prepare the selected room.'
      return null
    }
    finally {
      isPreparingWalkInQuote.value = false
    }
  }

  const toggleWalkInArticle = (articleId: string) => {
    walkInSelectedArticleIds.value = walkInSelectedArticleIds.value.includes(articleId)
      ? walkInSelectedArticleIds.value.filter(id => id !== articleId)
      : [...walkInSelectedArticleIds.value, articleId]
  }

  const createWalkInReservation = async () => {
    if (selectedReservationMethod.value !== 'no_booking' || !walkInCartRoom.value || !walkInSelectedHouse.value) return null

    clearApiError()
    syncApiContext()
    isPreparingInvoice.value = true

    try {
      const apiHouseId = `${walkInSelectedHouse.value.apiHouseId || ''}`
      const selectedArticles = walkInAvailableArticles.value.filter(article =>
        walkInSelectedArticleIds.value.includes(`${article.id || ''}`),
      )

      const walkInResponse = await apiClient.makeWalkIn<{
        error?: boolean
        message?: string
        code?: string
        referenceNumber?: string
      }>({
        houseId: apiHouseId,
        checkIn: walkInSearch.value.checkIn,
        checkOut: walkInSearch.value.checkOut,
        rooms: [walkInCartRoom.value],
        articles: mapArticlesToWalkInArticles(
          selectedArticles,
          Number(walkInCartRoom.value.roomId || 0),
          apiHouseId,
        ),
      })

      if (walkInResponse.error || (!walkInResponse.code && !walkInResponse.referenceNumber)) {
        apiError.value = walkInResponse.message || 'Failed to create the walk-in reservation.'
        return null
      }

      const bookingLookupCandidates = [
        `${walkInResponse.code || ''}`.trim(),
        `${walkInResponse.referenceNumber || ''}`.trim(),
      ].filter(Boolean)

      let detailResponse: Record<string, unknown> | null = null
      let bookingCode = bookingLookupCandidates[0] || ''

      for (const candidate of bookingLookupCandidates) {
        try {
          const response = await apiClient.bookingDetail<Record<string, unknown>>(candidate, 'fullView')
          const responseRecord = response as Record<string, unknown>
          if (responseRecord && responseRecord.error !== true && responseRecord.detail) {
            detailResponse = responseRecord
            bookingCode = candidate
            break
          }
        }
        catch {
        }
      }

      if (!detailResponse) {
        apiError.value = 'The walk-in reservation was created, but the booking detail could not be opened.'
        return null
      }

      const summary = normalizeExistingBookingFromApi({
        detail: detailResponse,
      }, bookingCode)
      const reservationId = summary.reservationId || extractReservationIdFromLookup(detailResponse)

      if (!reservationId) {
        apiError.value = 'The walk-in reservation was created, but the booking detail could not be loaded.'
        return null
      }

      const saveCustomerResponse = await apiClient.saveCustomer<{
        error?: boolean
        message?: string
      }>({
        reservationId,
        page: 'BOOKING',
        customer: {
          title: customerDetails.value.title,
          company: customerDetails.value.company,
          firstName: customerDetails.value.firstName,
          lastName: customerDetails.value.lastName,
          name: `${customerDetails.value.firstName} ${customerDetails.value.lastName}`.trim(),
          email: customerDetails.value.email,
          secondaryEmail: customerDetails.value.secondaryEmail,
          dialCode: customerDetails.value.dialCode,
          contactNumber: customerDetails.value.phone,
          street: customerDetails.value.address,
          city: customerDetails.value.city,
          postalCode: customerDetails.value.postalCode,
          country: customerDetails.value.country,
          countryName: customerDetails.value.country,
          state: customerDetails.value.state,
          province: customerDetails.value.province,
          uid: customerDetails.value.uid,
          type: 1,
        },
      })

      if (saveCustomerResponse.error) {
        apiError.value = saveCustomerResponse.message || 'The walk-in reservation was created, but guest details could not be saved.'
        return null
      }

      const confirmBookingResponse = await apiClient.saveNote<{
        error?: boolean
        message?: string
      }>({
        reservationId,
        note: customerDetails.value.specialRequests || '',
        agree: '1',
      })

      if (confirmBookingResponse.error) {
        apiError.value = confirmBookingResponse.message || 'The walk-in reservation was created, but confirmation could not be completed.'
        return null
      }

      const refreshedDetailResponse = await apiClient.bookingDetail<Record<string, unknown>>(bookingCode, 'fullView')
      const refreshedSummary = normalizeExistingBookingFromApi({
        detail: refreshedDetailResponse,
      }, bookingCode)

      if (!refreshedSummary.found) {
        apiError.value = 'The walk-in reservation was created, but the overview could not be prepared.'
        return null
      }

      existingBooking.value = refreshedSummary
      customerDetails.value = bookingSummaryToCustomerDetails(refreshedSummary, customerDetails.value)
      invoice.value = normalizeInvoiceFromBookingSummary(refreshedSummary, customerDetails.value)
      return refreshedSummary
    }
    catch (error) {
      apiError.value = error instanceof Error ? error.message : 'Failed to create the walk-in reservation.'
      return null
    }
    finally {
      isPreparingInvoice.value = false
    }
  }

  const prepareRecoveryInvoice = () => {
    if (!recoveryMode.value) return
    invoice.value = createRecoveryInvoice(recoveryMode.value)
  }

  const recoverReservation = async () => {
    if (!recoveryMode.value) return null

    clearApiError()
    syncApiContext()
    isRecoveringAccount.value = true

    try {
      const response = recoveryLookup.value.bookingReference
        ? await apiClient.findReservation(recoveryLookup.value.bookingReference)
        : await apiClient.request('front/findReservation', {
            method: 'POST',
            body: buildRecoveryPayload(recoveryMode.value, recoveryLookup.value),
          })

      return normalizeRecoveryResultFromApi(response, recoveryMode.value, recoveryLookup.value)
    }
    catch (error) {
      apiError.value = error instanceof Error ? error.message : 'Failed to search for the reservation.'
      return {
        found: false,
        requiresPayment: false,
        message: 'We could not contact the reservation service. Please verify the details or ask a staff member for help.',
        customer: null,
        invoiceItems: [],
      }
    }
    finally {
      isRecoveringAccount.value = false
    }
  }

  const markPaymentProcessing = (method: PaymentMethod) => {
    paymentMethod.value = method
    paymentStatus.value = 'processing'
  }

  const markPaid = () => {
    paymentStatus.value = 'paid'
    if (!passcode.value) {
      passcode.value = generatePasscode()
    }
    flowCompleted.value = true
  }

  const completePayment = async (method: PaymentMethod) => {
    if (!invoice.value) return false

    clearApiError()
    isProcessingPayment.value = true
    markPaymentProcessing(method)

    try {
      await new Promise(resolve => setTimeout(resolve, 1400))
      passcode.value = generatePasscode()
      paymentStatus.value = 'paid'
      flowCompleted.value = true
      return true
    }
    catch (error) {
      apiError.value = error instanceof Error ? error.message : 'Payment processing failed.'
      paymentStatus.value = 'idle'
      paymentMethod.value = method
      return false
    }
    finally {
      isProcessingPayment.value = false
    }
  }

  const setDirectCompletion = (generatedPasscode: string) => {
    paymentMethod.value = 'waived'
    paymentStatus.value = 'paid'
    passcode.value = generatedPasscode
    flowCompleted.value = true
  }

  const setPaymentCompletion = (method: PaymentMethod, generatedPasscode: string) => {
    paymentMethod.value = method
    paymentStatus.value = 'paid'
    passcode.value = generatedPasscode
    flowCompleted.value = true
  }

  const createPaymentSnapshot = (): PaymentSnapshot => ({
    language: language.value,
    selectedReservationMethod: selectedReservationMethod.value,
    recoveryMode: recoveryMode.value,
    customerDetails: { ...customerDetails.value },
    invoice: invoice.value ? { ...invoice.value, items: [...invoice.value.items] } : null,
    paymentMethod: paymentMethod.value,
    existingBooking: existingBooking.value
      ? {
          ...existingBooking.value,
          raw: existingBooking.value.raw ? { ...existingBooking.value.raw } : null,
        }
      : null,
  })

  const restorePaymentSnapshot = (snapshot: PaymentSnapshot) => {
    language.value = snapshot.language
    selectedReservationMethod.value = snapshot.selectedReservationMethod
    recoveryMode.value = snapshot.recoveryMode
    customerDetails.value = { ...snapshot.customerDetails }
    invoice.value = snapshot.invoice
      ? { ...snapshot.invoice, items: [...snapshot.invoice.items] }
      : null
    paymentMethod.value = snapshot.paymentMethod
    existingBooking.value = snapshot.existingBooking
      ? {
          ...snapshot.existingBooking,
          raw: snapshot.existingBooking.raw ? { ...snapshot.existingBooking.raw } : null,
        }
      : null
  }

  const resetAll = () => {
    selectedReservationMethod.value = null
    recoveryMode.value = null
    customerDetails.value = emptyCustomerDetails()
    recoveryLookup.value = emptyRecoveryLookup()
    invoice.value = null
    paymentMethod.value = null
    paymentStatus.value = 'idle'
    passcode.value = ''
    flowCompleted.value = false
    bookingLookupId.value = ''
    existingBooking.value = null
    walkInSearch.value = {
      houseId: walkInSearch.value.houseId || '158',
      ...getDefaultWalkInDates(),
      adults: 1,
      children: 0,
      rooms: 1,
    }
    walkInHouses.value = []
    walkInSelectedHouse.value = null
    walkInHouseToken.value = ''
    walkInRooms.value = []
    walkInSelectedRoom.value = null
    walkInCartRoom.value = null
    walkInAvailableArticles.value = []
    walkInSelectedArticleIds.value = []
    apiError.value = ''
    isPreparingInvoice.value = false
    isRecoveringAccount.value = false
    isProcessingPayment.value = false
    isSearchingBooking.value = false
    isLoadingWalkInAvailability.value = false
    isLoadingWalkInHouse.value = false
    isPreparingWalkInQuote.value = false
  }

  return {
    language,
    selectedReservationMethod,
    recoveryMode,
    customerDetails,
    recoveryLookup,
    invoice,
    paymentMethod,
    paymentStatus,
    passcode,
    flowCompleted,
    bookingLookupId,
    existingBooking,
    walkInSearch,
    walkInHouses,
    walkInSelectedHouse,
    walkInHouseToken,
    walkInRooms,
    walkInSelectedRoom,
    walkInCartRoom,
    walkInAvailableArticles,
    walkInSelectedArticleIds,
    apiError,
    isPreparingInvoice,
    isRecoveringAccount,
    isProcessingPayment,
    isSearchingBooking,
    isLoadingWalkInAvailability,
    isLoadingWalkInHouse,
    isPreparingWalkInQuote,
    isRecoveryFlow,
    reservationLabel,
    recoveryLabel,
    progressSteps,
    getStepIndex,
    bootstrapApi,
    selectReservationMethod,
    selectRecoveryMode,
    updateCustomerDetails,
    updateRecoveryLookup,
    updateBookingLookupId,
    updateWalkInSearch,
    clearApiError,
    searchExistingBooking,
    prepareReservationInvoice,
    loadWalkInAvailability,
    selectWalkInHouse,
    loadWalkInHouse,
    prepareWalkInQuote,
    toggleWalkInArticle,
    createWalkInReservation,
    prepareRecoveryInvoice,
    recoverReservation,
    markPaymentProcessing,
    markPaid,
    completePayment,
    setDirectCompletion,
    setPaymentCompletion,
    createPaymentSnapshot,
    restorePaymentSnapshot,
    resetAll,
  }
})
