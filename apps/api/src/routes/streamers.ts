import { FastifyInstance } from 'fastify'
import { db } from '@dota-replay/db'
import type { StreamerData } from '@dota-replay/types'
import { isAdminRequest } from '../lib/adminAuth'

const MAX_LIMIT = 100

const createStreamerSchema = {
  body: {
    type: 'object',
    required: ['steamAccountId'],
    properties: {
      steamAccountId: { type: ['string', 'integer'] },
      displayName:    { type: 'string' },
      platformIds:    { type: 'object' },
      verified:       { type: 'boolean' },
    },
  },
} as const

export default async function streamersRoutes(app: FastifyInstance) {
  app.get('/', async (request) => {
    const { limit, offset } = request.query as { limit?: string; offset?: string }
    const take = Math.min(Math.max(parseInt(limit ?? '', 10) || 100, 1), MAX_LIMIT)
    const skip = Math.max(parseInt(offset ?? '', 10) || 0, 0)

    const streamers = await db.streamer.findMany({
      take,
      skip,
      orderBy: { createdAt: 'desc' },
    })
    return { streamers }
  })

  app.post('/', { schema: createStreamerSchema }, async (request, reply) => {
    if (!isAdminRequest(request)) return reply.status(403).send({ error: 'Forbidden' })

    const data = request.body as StreamerData

    let steamAccountId: bigint
    try {
      steamAccountId = BigInt(data.steamAccountId)
    } catch {
      return reply.status(400).send({ error: 'Invalid steamAccountId' })
    }

    const streamer = await db.streamer.create({
      data: {
        steamAccountId,
        displayName: data.displayName,
        twitchId: data.platformIds?.twitch,
        youtubeChannelId: data.platformIds?.youtube,
        kickUsername: data.platformIds?.kick,
        trovoUsername: data.platformIds?.trovo,
        facebookPageId: data.platformIds?.facebook,
        tiktokUsername: data.platformIds?.tiktok,
        verified: data.verified ?? false,
      },
    })

    return reply.status(201).send({ streamer })
  })

  app.get('/:steamId', async (request, reply) => {
    const { steamId } = request.params as { steamId: string }

    let steamAccountId: bigint
    try {
      steamAccountId = BigInt(steamId)
    } catch {
      return reply.status(400).send({ error: 'Invalid steamId' })
    }

    const streamer = await db.streamer.findUnique({
      where: { steamAccountId },
      include: {
        clips: {
          include: { event: true },
          orderBy: { createdAt: 'desc' },
          take: 60,
        },
      },
    })

    if (!streamer) {
      return reply.status(404).send({ error: 'Streamer not found' })
    }

    return { streamer }
  })
}
