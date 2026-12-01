import { passkeyClient } from '@better-auth/passkey/client'
import {
  adminClient,
  inferAdditionalFields,
  jwtClient,
  lastLoginMethodClient,
  organizationClient,
} from 'better-auth/client/plugins'
import { createAuthClient } from 'better-auth/react'
import { additionalFields } from './lib/additional-fields'

/** Create authentication client for web */
export function createClient(origin?: string) {
  return createAuthClient({
    baseURL: origin,
    plugins: [
      passkeyClient(),
      jwtClient(),
      organizationClient(),
      adminClient(),
      lastLoginMethodClient(),
      inferAdditionalFields({ user: additionalFields }),
    ],
  })
}
