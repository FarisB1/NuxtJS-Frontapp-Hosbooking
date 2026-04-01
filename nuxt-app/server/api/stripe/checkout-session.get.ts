import Stripe from 'stripe'

export default defineEventHandler(async (event) => {
  const secretKey = process.env.STRIPE_SECRET_KEY
  if (!secretKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Missing STRIPE_SECRET_KEY',
    })
  }

  const sessionId = `${getQuery(event).sessionId || ''}`
  if (!sessionId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Missing sessionId',
    })
  }

  const stripe = new Stripe(secretKey)
  const session = await stripe.checkout.sessions.retrieve(sessionId)

  return {
    id: session.id,
    status: session.status,
    paymentStatus: session.payment_status,
    amountTotal: session.amount_total,
    currency: session.currency,
    metadata: session.metadata,
  }
})
