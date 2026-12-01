import { createAuth } from '@libraries/auth/server'
import { exportPKCS8, generateKeyPair } from 'jose'
import { beforeAll, describe, expect, test, vi } from 'vitest'

// Exercise the real auth plugins and HTTP handler without requiring Postgres.
vi.mock('better-auth/adapters/drizzle', async () => {
  const { memoryAdapter } = await import('better-auth/adapters/memory')
  return { drizzleAdapter: () => memoryAdapter({}) }
})

let privateKey: string

beforeAll(async () => {
  const keys = await generateKeyPair('ES256', { extractable: true })
  privateKey = await exportPKCS8(keys.privateKey)
})

function setup(nodeEnv = 'production') {
  const secondaryStorage = {
    get: vi.fn().mockResolvedValue(null),
    set: vi.fn().mockResolvedValue(undefined),
    delete: vi.fn().mockResolvedValue(undefined),
    getAndDelete: vi.fn().mockResolvedValue(null),
    increment: vi.fn().mockResolvedValue(1),
  }
  const auth = createAuth({
    db: {},
    secondaryStorage,
    logger: { disabled: true },
    env: {
      NODE_ENV: nodeEnv,
      BETTER_AUTH_URL: 'https://justpets.app',
      BETTER_AUTH_SECRET: 'test-auth-secret-with-at-least-32-characters',
      APPLE_CLIENT_ID: 'test-apple-client',
      APPLE_KEY_ID: 'test-apple-key',
      APPLE_TEAM_ID: 'test-apple-team',
      APPLE_PRIVATE_KEY: privateKey,
      GOOGLE_CLIENT_ID: 'test-google-client',
      GOOGLE_CLIENT_SECRET: 'test-google-secret',
      FACEBOOK_CLIENT_ID: 'test-facebook-client',
      FACEBOOK_CLIENT_SECRET: 'test-facebook-secret',
      OAUTH_PROXY_URL: 'https://justpets.app',
      OAUTH_PROXY_SECRET: 'test-proxy-secret-with-at-least-32-characters',
    },
  })
  return { auth, secondaryStorage }
}

describe('createAuth', () => {
  test.each(['production', 'development'])('uses secure session cookies in %s', async (env) => {
    const { auth } = setup(env)
    const context = await auth.$context

    expect(context.authCookies.sessionToken.attributes).toMatchObject({
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
    })
  })

  test.each([
    ['production', false],
    ['development', true],
  ])('limits Expo and localhost origins to development (%s)', async (env, allowed) => {
    const { auth } = setup(env)
    const context = await auth.$context

    expect(context.trustedOrigins.includes('exp://')).toBe(allowed)
    expect(context.trustedOrigins.includes('https://justpets.localhost')).toBe(allowed)
    expect(context.trustedOrigins).toContain('justpets-parent://')
  })
})
