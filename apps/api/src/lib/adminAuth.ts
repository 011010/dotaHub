import type { FastifyRequest } from 'fastify'

// Admin requests must send X-Admin-Key matching ADMIN_SECRET.
// If ADMIN_SECRET is not configured the API is open (dev-only).
export function isAdminRequest(req: FastifyRequest): boolean {
  const secret = process.env.ADMIN_SECRET
  if (!secret) return true
  return req.headers['x-admin-key'] === secret
}
