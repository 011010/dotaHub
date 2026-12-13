import type { FastifyRequest } from 'fastify'

export const TOKEN_COOKIE = 'dotahub_token'
const MAX_AGE_SECONDS = 7 * 24 * 60 * 60

// Reads the session JWT from the httpOnly cookie (preferred) or a Bearer header
export function tokenFromRequest(req: FastifyRequest): string | undefined {
  const auth = req.headers.authorization
  if (auth?.startsWith('Bearer ')) return auth.slice(7)

  const cookie = req.headers.cookie
  if (!cookie) return undefined

  for (const part of cookie.split(';')) {
    const [name, ...rest] = part.trim().split('=')
    if (name === TOKEN_COOKIE) return decodeURIComponent(rest.join('='))
  }
  return undefined
}

function secureFlag(): string {
  return process.env.NODE_ENV === 'production' ? '; Secure' : ''
}

export function sessionCookie(token: string): string {
  return `${TOKEN_COOKIE}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${MAX_AGE_SECONDS}${secureFlag()}`
}

export function clearedSessionCookie(): string {
  return `${TOKEN_COOKIE}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secureFlag()}`
}
