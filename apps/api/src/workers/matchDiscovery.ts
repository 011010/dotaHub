import { db } from '@dota-replay/db'
import { OpenDotaClient } from '@dota-replay/dota-api'
import { matchIngestQueue } from '../lib/queue'
import { logger } from '../lib/logger'

// Steam64 → 32-bit Dota account ID
const STEAM_ID_OFFSET = 76561197960265728n

// How often to scan registered streamers for new matches
const POLL_INTERVAL_MS =
  parseInt(process.env.DISCOVERY_INTERVAL_MS ?? '', 10) || 5 * 60_000

// Ignore matches that started recently (still in progress)
const MIN_MATCH_AGE_MS = 10 * 60_000

const MAX_STREAMERS_PER_CYCLE = 200
const MAX_QUEUE_PER_CYCLE = 10        // avoid bursts that trip OpenDota rate limits
const MAX_MATCHES_PER_STREAMER = 5    // only the most recent unfinished ones
const DELAY_BETWEEN_PLAYERS_MS = 250  // stay well under OpenDota's 60 req/min

const openDota = new OpenDotaClient({ apiKey: process.env.OPENDOTA_API_KEY })

let running = false

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

async function discoverOnce(): Promise<void> {
  if (running) return
  running = true

  try {
    const streamers = await db.streamer.findMany({
      select: { steamAccountId: true },
      take:   MAX_STREAMERS_PER_CYCLE,
    })

    let queued = 0

    for (const streamer of streamers) {
      const accountId = streamer.steamAccountId - STEAM_ID_OFFSET

      try {
        const recent = await openDota.getPlayerRecentMatches(accountId)
        const now    = Date.now()

        let perStreamer = 0
        for (const match of recent ?? []) {
          if (queued >= MAX_QUEUE_PER_CYCLE) break
          if (perStreamer >= MAX_MATCHES_PER_STREAMER) break
          // Skip live matches and anything already ingested
          if (!match.duration || match.duration <= 0) continue
          if (now - match.start_time * 1000 < MIN_MATCH_AGE_MS) continue

          const matchId = BigInt(match.match_id)
          const exists  = await db.match.findUnique({ where: { matchId }, select: { id: true } })
          if (exists) continue

          await matchIngestQueue.add('match:ingest', { matchId: matchId.toString() })
          queued++
          perStreamer++
        }
      } catch (err) {
        logger.warn(
          { err, steamId: streamer.steamAccountId.toString() },
          'Match discovery failed for streamer'
        )
      }

      await sleep(DELAY_BETWEEN_PLAYERS_MS)
    }

    if (queued > 0) logger.info({ queued }, 'Match discovery queued new matches')
  } catch (err) {
    logger.error({ err }, 'Match discovery cycle failed')
  } finally {
    running = false
  }
}

export function startMatchDiscovery(): NodeJS.Timeout {
  logger.info({ intervalMs: POLL_INTERVAL_MS }, 'Match discovery started')
  // Run one cycle right away, then on the interval
  void discoverOnce()
  return setInterval(() => void discoverOnce(), POLL_INTERVAL_MS)
}
