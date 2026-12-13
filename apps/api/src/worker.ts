import 'dotenv/config'
;(BigInt.prototype as unknown as { toJSON: () => string }).toJSON = function () { return this.toString() }
import { startWorkers } from './workers'
import { startMatchDiscovery } from './workers/matchDiscovery'
import { logger } from './lib/logger'

logger.info('Starting workers...')
const workers = startWorkers()
const discoveryTimer = startMatchDiscovery()

let shuttingDown = false
async function shutdown(signal: string) {
  if (shuttingDown) return
  shuttingDown = true

  logger.info({ signal }, 'Shutting down workers, draining active jobs...')
  clearInterval(discoveryTimer)
  // close() waits for active jobs to finish and stops fetching new ones
  await Promise.all(workers.map(w => w.close()))
  logger.info('Workers closed')
  process.exit(0)
}

process.on('SIGTERM', () => void shutdown('SIGTERM'))
process.on('SIGINT',  () => void shutdown('SIGINT'))
