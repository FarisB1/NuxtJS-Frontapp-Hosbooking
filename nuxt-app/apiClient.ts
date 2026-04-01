export interface RequestOptions extends RequestInit {
  headers?: Record<string, string>
  body?: BodyInit | FormData | Record<string, unknown> | unknown[] | null
  responseType?: 'json' | 'arraybuffer' | 'blob' | 'text'
}

export type ApiRecord = Record<string, unknown>

export interface ApiSettings {
  customerCanConfirmOffer?: string | number
  agbLink?: string
  impressumLink?: string
  logo?: string
  [key: string]: unknown
}

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value) && !(value instanceof FormData)

class ApiClient {
  private static instance: ApiClient
  private domain = 'demo'
  private appLocale = 'en'
  private settings: ApiSettings = {}

  private constructor() {}

  public static getInstance(): ApiClient {
    if (!ApiClient.instance) {
      ApiClient.instance = new ApiClient()
    }

    return ApiClient.instance
  }

  setAppLocale(locale: string) {
    this.appLocale = locale || 'en'
  }

  getLocale() {
    return this.appLocale
  }

  setDomain(hostname: string) {
    const normalizedHost = hostname.trim().toLowerCase()
    const localOverride = import.meta.client
      ? window.localStorage.getItem('hosbooking-domain')?.trim().toLowerCase()
      : ''

    if (localOverride) {
      this.domain = localOverride
      return
    }

    if (!normalizedHost || normalizedHost === 'localhost' || normalizedHost.startsWith('127.0.0.1')) {
      this.domain = 'demo'
      return
    }

    if (normalizedHost === 'test.hosbooking.com' || normalizedHost === 'fo.dev.snowoffice.at') {
      this.domain = 'test'
      return
    }

    const firstLabel = normalizedHost.split('.')[0]
    this.domain = firstLabel || 'test'
  }

  getDomain() {
    return this.domain
  }

  private getBaseUrl() {
    return '/api/hos'
  }

  async downloadInvoice(reservationId: string): Promise<void> {
    const data = await this.request<ArrayBuffer>(
      `content/printInvoice?id=${encodeURIComponent(reservationId)}`,
      { method: 'GET', responseType: 'arraybuffer' },
    )
    const blob = new Blob([data], { type: 'application/pdf' })
    const url = window.URL.createObjectURL(blob)
    window.open(url)
  }

  async request<T = unknown>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const url = `${this.getBaseUrl()}/${endpoint.replace(/^\/+/, '')}`
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'Accept-Language': this.appLocale,
      token: 'front',
      Domain: this.domain,
      ...options.headers,
    }

    let body: BodyInit | undefined

    if (options.body instanceof FormData) {
      body = options.body
      delete headers['Content-Type']
    }
    else if (typeof options.body === 'string' || options.body instanceof Blob || options.body instanceof URLSearchParams) {
      body = options.body
    }
    else if (options.body != null) {
      body = JSON.stringify(options.body)
      headers['Content-Type'] = 'application/json'
    }

    const response = await fetch(url, {
      ...options,
      headers,
      body,
    })

    if (!response.ok) {
      const errorText = await response.text().catch(() => '')
      throw new Error(`API request failed: ${response.status}${errorText ? ` ${errorText}` : ''}`)
    }

    switch (options.responseType) {
      case 'arraybuffer':
        return await response.arrayBuffer() as T
      case 'blob':
        return await response.blob() as T
      case 'text':
        return await response.text() as T
      default:
        return await response.json() as T
    }
  }

  setSettings(settings: ApiSettings) {
    this.settings = settings
  }

  getCanCustomerConfirmOffer() {
    return Number.parseInt(`${this.settings.customerCanConfirmOffer ?? 0}`, 10) === 1
  }

  getSettings() {
    return this.settings
  }

  getAgbLink() {
    return `${this.settings.agbLink ?? ''}`
  }

  getImpressumLink() {
    return `${this.settings.impressumLink ?? ''}`
  }

  getLogo() {
    return `${this.settings.logo ?? ''}`
  }

  validateDomain<T = ApiRecord>() {
    return this.request<T>('checkDomain', { method: 'POST' })
  }

  async getHomeData<T = ApiRecord>() {
    const response = await this.request<T>('frontApp/home/datas', { method: 'GET' })

    if (isPlainObject(response)) {
      const settings = response.settings
      if (isPlainObject(settings)) {
        this.setSettings(settings)
      }
    }

    return response
  }

  findReservation<T = ApiRecord>(referenceNumber: string) {
    return this.request<T>('front/findReservation', {
      method: 'POST',
      body: { referenceNumber },
    })
  }

  getAvailability<T = ApiRecord>(
    checkIn: string,
    checkOut: string,
    page: number,
    groupId: string | null,
  ) {
    const params = new URLSearchParams({
      checkIn,
      checkOut,
      adults: '1',
      children: '0',
      rooms: '1',
      page: `${page}`,
    })

    if (groupId) {
      params.set('groupId', groupId)
    }

    return this.request<T>(`frontApp/availability?${params.toString()}`, { method: 'GET' })
  }

  getHouse<T = ApiRecord>(houseId: string, checkIn: string, checkOut: string, groupId: string | null) {
    const params = new URLSearchParams({
      houseId,
      checkIn,
      checkOut,
    })

    if (groupId) {
      params.set('groupId', groupId)
    }

    return this.request<T>(`frontApp/house?${params.toString()}`, { method: 'GET' })
  }

  getRooms<T = ApiRecord>(
    houseId: string,
    houseToken: string,
    checkIn: string,
    checkOut: string,
    adults: string,
    rooms: string,
    groupId: string | null,
  ) {
    const params = new URLSearchParams({
      houseId,
      id: houseToken,
      checkIn,
      checkOut,
      adults,
      rooms,
    })

    if (groupId) {
      params.set('groupId', groupId)
    }

    return this.request<T>(`frontApp/rooms?${params.toString()}`, { method: 'GET' })
  }

  addToCart<T = ApiRecord>(payload: ApiRecord) {
    return this.request<T>('frontApp/addToCart', { method: 'POST', body: payload })
  }

  calculatePrice<T = ApiRecord>(payload: ApiRecord) {
    return this.request<T>('frontApp/calculatePrice', { method: 'POST', body: payload })
  }

  makeWalkIn<T = ApiRecord>(payload: ApiRecord) {
    return this.request<T>('frontApp/makeWalkIn', { method: 'POST', body: payload })
  }

  cancelWalking<T = ApiRecord>(reservationId: string) {
    return this.request<T>('frontApp/cancelBooking', {
      method: 'POST',
      body: { reservationId },
    })
  }

  bookingDetail<T = ApiRecord>(reservationId: string, type = 'confirmBooking') {
    const params = new URLSearchParams({
      id: reservationId,
      page: type,
    })

    return this.request<T>(`frontApp/bookingDetail?${params.toString()}`, { method: 'GET' })
  }

  saveCustomer<T = ApiRecord>(payload: ApiRecord) {
    return this.request<T>('frontApp/saveCustomer', { method: 'POST', body: payload })
  }

  updateCustomer<T = ApiRecord>(payload: ApiRecord) {
    return this.request<T>('frontApp/updateCustomer', { method: 'POST', body: payload })
  }

  saveNote<T = ApiRecord>(payload: ApiRecord) {
    return this.request<T>('frontApp/confirmBooking', { method: 'POST', body: payload })
  }

  getPaymentId<T = ApiRecord>(reservationId: string, isCustom: string, percentage: string) {
    const params = new URLSearchParams({
      reservationId,
      isCustom,
      percentage,
    })

    return this.request<T>(`frontApp/payment/getId?${params.toString()}`, { method: 'GET' })
  }

  processPayment<T = ApiRecord>(payload: ApiRecord) {
    return this.request<T>('frontApp/payment/process', {
      method: 'POST',
      body: payload,
    })
  }

  checkSaferPay<T = ApiRecord>(referenceNumber: string, token: string) {
    return this.request<T>('frontApp/payment/saferPay', {
      method: 'POST',
      body: { referenceNumber, token },
    })
  }

  getGroupBooking<T = ApiRecord>(groupId: string) {
    return this.request<T>(`frontApp/group?groupId=${encodeURIComponent(groupId)}`, { method: 'GET' })
  }

  updateTraveller<T = ApiRecord>(payload: ApiRecord) {
    return this.request<T>('frontApp/updateTraveller', {
      method: 'POST',
      body: payload,
    })
  }

  updateEmail<T = ApiRecord>(payload: ApiRecord) {
    return this.request<T>('frontApp/checkEmail', {
      method: 'POST',
      body: payload,
    })
  }

  confirmBooking<T = ApiRecord>(reservationId: string) {
    return this.request<T>('frontApp/confirmBookingByUser', {
      method: 'POST',
      body: { reservationId },
    })
  }

  getCalendar<T = ApiRecord>(houseId: string) {
    return this.request<T>(`frontApp/calendar?houseId=${encodeURIComponent(houseId)}`, { method: 'GET' })
  }

  uploadDocument<T = ApiRecord>(form: FormData) {
    return this.request<T>('frontApp/uploadPassport', {
      method: 'POST',
      body: form,
    })
  }

  getCheckInRooms<T = ApiRecord>(id: string, number: string) {
    const params = new URLSearchParams({
      id,
      referenceNumber: number,
    })

    return this.request<T>(`frontApp/checkIn/rooms?${params.toString()}`, { method: 'GET' })
  }

  openDoor<T = ApiRecord>(roomId: string, reservationId: string, doorType: string) {
    return this.request<T>('frontApp/checkIn/room/open', {
      method: 'POST',
      body: {
        reservationId,
        doorType,
        roomId,
      },
    })
  }

  openCommonDoor<T = ApiRecord>(doorId: string, reservationId: string, referenceNumber: string) {
    return this.request<T>('frontApp/checkIn/commonDoor/open', {
      method: 'POST',
      body: {
        reservationId,
        referenceNumber,
        doorId,
      },
    })
  }

  uploadSignature<T = ApiRecord>(reservationId: string, signature: string) {
    return this.request<T>('frontApp/saveSignature', {
      method: 'POST',
      body: {
        reservationId,
        signature,
      },
    })
  }

  getNearByPlaces<T = ApiRecord>(
    latitude: string,
    longitude: string,
    radius: string,
    sortBy: string,
    id: string,
  ) {
    const params = new URLSearchParams({
      latitude,
      longitude,
      radius,
      sortBy,
      id,
    })

    return this.request<T>(`guestApp/places?${params.toString()}`, { method: 'GET' })
  }

  getStates<T = ApiRecord>(country: string) {
    return this.request<T>(`frontApp/states?country=${encodeURIComponent(country)}`, { method: 'GET' })
  }

  getItalyProvince(stateCode: string, country: string) {
    const output: Array<{ value: string, text: string }> = []

    if (stateCode && country && country.toLowerCase() === 'it') {
      const state = stateCode.toLowerCase()

      if (state === 'abruzzo') {
        output.push({ value: 'CH', text: 'CH - Chieti' })
        output.push({ value: 'AQ', text: "AQ - L'Aquila" })
        output.push({ value: 'PE', text: 'PE - Pescara' })
        output.push({ value: 'TE', text: 'TE - Teramo' })
      }
      else if (state === 'basilicata') {
        output.push({ value: 'MT', text: 'MT - Matera' })
        output.push({ value: 'PZ', text: 'PZ - Potenza' })
      }
      else if (state === 'calabria') {
        output.push({ value: 'CS', text: 'CS - Cosenza' })
        output.push({ value: 'CZ', text: 'CZ - Catanzaro' })
        output.push({ value: 'KR', text: 'KR - Crotone' })
        output.push({ value: 'RC', text: 'RC - Reggio Calabria' })
        output.push({ value: 'VV', text: 'VV - Vibo Valentia' })
      }
      else if (state === 'campania') {
        output.push({ value: 'AV', text: 'AV - Avellino' })
        output.push({ value: 'BN', text: 'BN - Benevento' })
        output.push({ value: 'CE', text: 'CE - Caserta' })
        output.push({ value: 'NA', text: 'NA - Napoli' })
        output.push({ value: 'SA', text: 'SA - Salerno' })
      }
    }

    return output
  }
}

export const apiClient = ApiClient.getInstance()
