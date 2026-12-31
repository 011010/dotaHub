import './lib/bigint'
import Fastify, { type FastifyBaseLogger } from 'fastify'
import cors from '@fastify/cors'
import helmet from '@fastify/helmet'
import rateLimit from '@fastify/rate-limit'
import { logger } from './lib/logger'
import routes from './routes'

export async function buildApp() {
  const app = Fastify({
    loggerInstance: logger as unknown as FastifyBaseLogger,
  })

  await app.register(helmet)
  await app.register(cors, {
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
    credentials: true,
  })
  await app.register(rateLimit, {
    max: 120,
    timeWindow: '1 minute',
  })

  await app.register(routes)

  app.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }))

  return app
}