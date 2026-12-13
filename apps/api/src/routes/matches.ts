import { FastifyInstance } from 'fastify'
import { db } from '@dota-replay/db'
import { matchIngestQueue } from '../lib/queue'
import { isAdminRequest } from '../lib/adminAuth'

const MAX_LIMIT = 100

function clampInt(value: string | undefined, fallback: number, min: number, max: number): number {
  const n = parseInt(value ?? '', 10)
  if (Number.isNaN(n)) return fallback
  return Math.min(Math.max(n, min), max)
}

export default async function matchesRoutes(app: FastifyInstance) {
  // Static route must come before parametric /:id
  app.get('/recent', async (request) => {
    const { limit, offset } = request.query as { limit?: string; offset?: string }

    const matches = await db.match.findMany({
      take:    clampInt(limit, 20, 1, MAX_LIMIT),
      skip:    clampInt(offset, 0, 0, Number.MAX_SAFE_INTEGER),
      orderBy: { startTime: 'desc' },
    })

    return { matches }
  })

  app.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string }

    let matchId: bigint
    try {
      matchId = BigInt(id)
    } catch {
      return reply.status(400).send({ error: 'Invalid match id' })
    }

    const match = await db.match.findUnique({
      where:   { matchId },
      include: { events: true },
    })

    if (!match) return reply.status(404).send({ error: 'Match not found' })
    return { match }
  })

  // Trigger ingest for a given match ID (admin only)
  app.post<{ Body: { matchId: string } }>('/ingest', async (request, reply) => {
    if (!isAdminRequest(request)) return reply.status(403).send({ error: 'Forbidden' })

    const { matchId } = request.body ?? {}
    if (!matchId) return reply.status(400).send({ error: 'matchId is required' })

    let id: bigint
    try {
      id = BigInt(matchId)
    } catch {
      return reply.status(400).send({ error: 'Invalid matchId' })
    }

    const existing = await db.match.findUnique({ where: { matchId: id } })
    if (existing?.processed) {
      return reply.status(409).send({ error: 'Match already processed' })
    }

    await matchIngestQueue.add('match:ingest', { matchId: matchId })
    return reply.status(202).send({ queued: true, matchId: matchId })
  })
}
