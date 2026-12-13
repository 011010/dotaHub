import { FastifyInstance, FastifyRequest } from 'fastify'
import { db } from '@dota-replay/db'
import { verifyToken } from '../lib/jwt'
import { tokenFromRequest } from '../lib/session'

interface SubscribeBody {
  subscription: {
    endpoint: string
    keys: { p256dh: string; auth: string }
  }
}

const subscribeSchema = {
  body: {
    type: 'object',
    required: ['subscription'],
    properties: {
      subscription: {
        type: 'object',
        required: ['endpoint', 'keys'],
        properties: {
          endpoint: { type: 'string' },
          keys: {
            type: 'object',
            required: ['p256dh', 'auth'],
            properties: {
              p256dh: { type: 'string' },
              auth:   { type: 'string' },
            },
          },
        },
      },
    },
  },
} as const

async function getUserFromRequest(req: FastifyRequest): Promise<number | null> {
  const token = tokenFromRequest(req)
  if (!token) return null
  const payload = await verifyToken(token)
  if (!payload) return null

  const user = await db.user.findUnique({
    where:  { steamAccountId: BigInt(payload.steamId) },
    select: { id: true },
  })
  return user?.id ?? null
}

export default async function notificationsRoutes(app: FastifyInstance) {
  // ── POST /notifications/subscribe ──────────────────────────────────────────
  app.post<{ Body: SubscribeBody }>('/subscribe', { schema: subscribeSchema }, async (req, reply) => {
    const userId = await getUserFromRequest(req)
    if (!userId) return reply.status(401).send({ error: 'Unauthorized' })

    const { endpoint, keys } = req.body.subscription

    await db.pushSubscription.upsert({
      where:  { endpoint },
      create: { userId, endpoint, p256dh: keys.p256dh, auth: keys.auth },
      update: { userId, p256dh: keys.p256dh, auth: keys.auth },
    })

    return reply.status(201).send({ ok: true })
  })

  // ── DELETE /notifications/subscribe ────────────────────────────────────────
  app.delete<{ Body: { endpoint: string } }>('/subscribe', async (req, reply) => {
    const userId = await getUserFromRequest(req)
    if (!userId) return reply.status(401).send({ error: 'Unauthorized' })

    await db.pushSubscription.deleteMany({
      where: { endpoint: req.body.endpoint, userId },
    })

    return { ok: true }
  })

  // ── GET /notifications/vapid-public-key ────────────────────────────────────
  app.get('/vapid-public-key', async () => ({
    key: process.env.VAPID_PUBLIC_KEY ?? null,
  }))
}
