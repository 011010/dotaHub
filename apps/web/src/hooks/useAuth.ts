'use client'

import { useState, useEffect, useCallback } from 'react'
import { apiFetch } from '@/lib/api'

export interface AuthUser {
  steamId:      string
  displayName?: string
}

export function useAuth() {
  const [user,    setUser]    = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  // The session lives in an httpOnly cookie, so we always ask the API
  useEffect(() => {
    apiFetch<{ user: AuthUser }>('/auth/me')
      .then(data => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  const signOut = useCallback(async () => {
    try {
      await apiFetch('/auth/logout')
    } catch {
      // ignore — clear local state anyway
    }
    setUser(null)
  }, [])

  return { user, loading, signOut }
}
