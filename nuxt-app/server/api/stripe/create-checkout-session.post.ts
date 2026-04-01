import Stripe from 'stripe'

const getBaseUrl = (event: Parameters<typeof defineEventHandler>[0]) => {
  const headers = getRequestHeaders(event)
  const protocol = headers['x-forwarded-proto'] || 'http'
  const host = headers.host || 'localhost:3000'
  return `${protocol}://${host}`
}

export default defineEventHandler(async (event) => {
  const secretKey = process.env.STRIPE_SECRET_KEY
  if (!secretKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Missing STRIPE_SECRET_KEY',
    })
  }

  const stripe = new Stripe(secretKey)
  const body = await readBody<{
    amount: number
    currency?: string
    referenceNumber: string
    reservationId?: string
  }>(event)

  const amount = Number(body.amount || 0)
  if (!Number.isFinite(amount) || amount <= 0) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid amount',
    })
  }

  const currency = (body.currency || 'eur').toLowerCase()
  const baseUrl = getBaseUrl(event)

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    success_url: `${baseUrl}/payment/stripe/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/payment/stripe/cancel`,
    metadata: {
      referenceNumber: body.referenceNumber || '',
      reservationId: body.reservationId || '',
    },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency,
          unit_amount: Math.round(amount * 100),
          product_data: {
            name: `Reservation ${body.referenceNumber || 'Payment'}`,
            description: 'Stripe test payment for kiosk flow',
          },
        },
      },
    ],
  })

  return {
    id: session.id,
    url: session.url,
  }
})
