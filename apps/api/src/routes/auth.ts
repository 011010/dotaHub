import { FastifyInstance } from 'fastify'
import { db } from '@dota-replay/db'
import { buildSteamOpenIdUrl, verifySteamOpenId, getSteamProfile } from '../lib/steam'
import { signToken, verifyToken } from '../lib/jwt'
import { tokenFromRequest, sessionCookie, clearedSessionCookie } from '../lib/session'

const FRONTEND_URL = () => process.env.FRONTEND_URL ?? 'http://localhost:3000'

export default async function authRoutes(app: FastifyInstance) {
  // ── GET /auth/steam ─────────────────────────────────────────────────────────
  // Redirects the user to Steam's OpenID login page
  app.get('/steam', async (req, reply) => {
    const host     = req.headers['host'] ?? `localhost:${process.env.PORT ?? 3001}`
    const apiBase  = `${req.protocol}://${host}`
    const returnTo = `${apiBase}/auth/steam/callback`
    return reply.redirect(buildSteamOpenIdUrl(returnTo, apiBase))
  })

  // ── GET /auth/steam/callback ────────────────────────────────────────────────
  // Steam redirects here after login; verify OpenID, upsert user, issue JWT
  app.get('/steam/callback', async (req, reply) => {
    const params  = req.query as Record<string, string>
    const steamId = await verifySteamOpenId(params)

    if (!steamId) {
      return reply.redirect(`${FRONTEND_URL()}/login?error=auth_failed`)
    }

    const profile = await getSteamProfile(steamId, process.env.STEAM_API_KEY)

    const user = await db.user.upsert({
      where:  { steamAccountId: BigInt(steamId) },
      create: { steamAccountId: BigInt(steamId), displayName: profile?.displayName ?? null },
      update: { displayName: profile?.displayName ?? undefined },
    })

    const token = await signToken({
      steamId,
      displayName: user.displayName ?? undefined,
    })

    // httpOnly cookie: the token never touches JS or the URL
    return reply
      .header('Set-Cookie', sessionCookie(token))
      .redirect(`${FRONTEND_URL()}/auth/callback`)
  })

  // ── GET /auth/me ────────────────────────────────────────────────────────────
  // Returns the current user decoded from the session cookie (or Bearer token)
  app.get('/me', async (req, reply) => {
    const token = tokenFromRequest(req)
    if (!token) {
      return reply.status(401).send({ error: 'Unauthorized' })
    }

    const payload = await verifyToken(token)
    if (!payload) {
      return reply.status(401).send({ error: 'Invalid or expired token' })
    }

    return { user: { steamId: payload.steamId, displayName: payload.displayName } }
  })

  // ── GET /auth/logout ────────────────────────────────────────────────────────
  // Clears the session cookie
  app.get('/logout', async (_req, reply) => {
    return reply
      .header('Set-Cookie', clearedSessionCookie())
      .send({ ok: true })
  })
}
