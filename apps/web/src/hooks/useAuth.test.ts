import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useAuth } from './useAuth'

const mockApiFetch = vi.hoisted(() => vi.fn())
vi.mock('@/lib/api', () => ({ apiFetch: mockApiFetch }))

beforeEach(() => {
  vi.clearAllMocks()
})
afterEach(() => { vi.restoreAllMocks() })

describe('useAuth', () => {
  it('starts with loading=true while /auth/me is in flight', () => {
    mockApiFetch.mockReturnValue(new Promise(() => {})) // never resolves
    const { result } = renderHook(() => useAuth())
    expect(result.current.loading).toBe(true)
    expect(result.current.user).toBeNull()
  })

  it('sets loading=false and user=null when there is no session', async () => {
    mockApiFetch.mockRejectedValue(new Error('Unauthorized'))
    const { result } = renderHook(() => useAuth())
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.user).toBeNull()
  })

  it('fetches /auth/me and sets user when a session exists', async () => {
    mockApiFetch.mockResolvedValue({
      user: { steamId: '76561198000000001', displayName: 'eyes' },
    })

    const { result } = renderHook(() => useAuth())
    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.user).toEqual({ steamId: '76561198000000001', displayName: 'eyes' })
    expect(mockApiFetch).toHaveBeenCalledWith('/auth/me')
  })

  it('signOut calls /auth/logout and clears the user', async () => {
    mockApiFetch.mockResolvedValueOnce({
      user: { steamId: '76561198000000001', displayName: 'eyes' },
    })

    const { result } = renderHook(() => useAuth())
    await waitFor(() => expect(result.current.user).not.toBeNull())

    mockApiFetch.mockResolvedValueOnce({ ok: true })
    await act(async () => { await result.current.signOut() })

    expect(mockApiFetch).toHaveBeenCalledWith('/auth/logout')
    expect(result.current.user).toBeNull()
  })
})
