const getUpstreamBaseUrl = (domain: string) =>
  domain === 'test'
    ? 'https://testapi.hosbooking.com'
    : 'https://api.hosbooking.com'

const pickHeader = (headers: Record<string, string | undefined>, key: string, fallback = '') =>
  headers[key] || headers[key.toLowerCase()] || fallback

export default defineEventHandler(async (event) => {
  const path = getRouterParam(event, 'path')
  const pathSegments = Array.isArray(path) ? path : [path]
  const normalizedPath = pathSegments.filter(Boolean).join('/')
  const incomingHeaders = getRequestHeaders(event)

  const domain = pickHeader(incomingHeaders, 'domain', 'demo')
  const locale = pickHeader(incomingHeaders, 'accept-language', 'en')
  const token = pickHeader(incomingHeaders, 'token', 'front')
  const contentType = pickHeader(incomingHeaders, 'content-type')

  const query = getQuery(event)
  const searchParams = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (Array.isArray(value)) {
      for (const entry of value) {
        if (entry != null) searchParams.append(key, `${entry}`)
      }
    }
    else if (value != null) {
      searchParams.set(key, `${value}`)
    }
  }

  const upstreamUrl = `${getUpstreamBaseUrl(domain)}/${normalizedPath}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`
  const method = event.method || 'GET'
  const body = method === 'GET' || method === 'HEAD'
    ? undefined
    : await readRawBody(event, false)

  const upstreamHeaders: Record<string, string> = {
    Accept: pickHeader(incomingHeaders, 'accept', 'application/json'),
    'Accept-Language': locale,
    Domain: domain,
    token,
  }

  if (contentType) {
    upstreamHeaders['Content-Type'] = contentType
  }

  const response = await fetch(upstreamUrl, {
    method,
    headers: upstreamHeaders,
    body,
  })

  setResponseStatus(event, response.status, response.statusText)

  const responseContentType = response.headers.get('content-type')
  if (responseContentType) {
    setHeader(event, 'content-type', responseContentType)
  }

  if (!response.ok) {
    const errorBody = await response.text()
    return errorBody
  }

  if (responseContentType?.includes('application/json')) {
    return await response.json()
  }

  return new Uint8Array(await response.arrayBuffer())
})
