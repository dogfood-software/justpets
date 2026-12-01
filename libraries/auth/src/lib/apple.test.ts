import { exportPKCS8, generateKeyPair, jwtVerify } from 'jose'
import { beforeAll, describe, expect, test } from 'vitest'
import { generateAppleClientSecret } from './apple'

describe('generateAppleClientSecret', () => {
  let keys: Awaited<ReturnType<typeof generateKeyPair>>
  let privateKey: string

  beforeAll(async () => {
    keys = await generateKeyPair('ES256', { extractable: true })
    privateKey = await exportPKCS8(keys.privateKey)
  })

  test('signs a verifiable token with the Apple audience and supplied credentials', async () => {
    const before = Math.floor(Date.now() / 1000)
    const token = await generateAppleClientSecret({
      clientId: 'software.dogfood.justpets',
      teamId: 'test-team',
      keyId: 'test-key',
      privateKey,
    })
    const after = Math.floor(Date.now() / 1000)
    const { payload, protectedHeader } = await jwtVerify(token, keys.publicKey, {
      algorithms: ['ES256'],
      issuer: 'test-team',
      subject: 'software.dogfood.justpets',
      audience: 'https://appleid.apple.com',
    })

    expect(protectedHeader).toEqual({ alg: 'ES256', kid: 'test-key' })
    expect(payload.iat).toBeGreaterThanOrEqual(before)
    expect(payload.iat).toBeLessThanOrEqual(after)
    expect(payload.exp! - payload.iat!).toBe(180 * 24 * 60 * 60)
    await expect(
      jwtVerify(token, keys.publicKey, { currentDate: new Date(payload.exp! * 1000) }),
    ).rejects.toThrow('"exp" claim timestamp check failed')
  })

  test('rejects a malformed private key instead of issuing a token', async () => {
    await expect(
      generateAppleClientSecret({
        clientId: 'software.dogfood.justpets',
        teamId: 'test-team',
        keyId: 'test-key',
        privateKey: 'invalid-key',
      }),
    ).rejects.toThrow()
  })
})
