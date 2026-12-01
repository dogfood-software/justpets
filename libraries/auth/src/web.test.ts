import { createClient } from '@libraries/auth/web'
import { afterEach, describe, expect, test, vi } from 'vitest'

describe('createClient', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  test('fetches the session from the supplied auth origin', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValue(new Response('null', { headers: { 'Content-Type': 'application/json' } }))
    vi.stubGlobal('fetch', fetch)
    const client = createClient('https://justpets.app')

    const result = await client.getSession()

    expect(result.error).toBeNull()
    expect(result.data).toBeNull()
    expect(fetch).toHaveBeenCalledWith(
      new URL('https://justpets.app/api/auth/get-session'),
      expect.objectContaining({ method: 'GET', credentials: 'include' }),
    )
  })
})
