'use client'

import {
  ConsentBanner,
  ConsentDialog,
  ConsentDialogLink,
  ConsentProvider,
  hosted,
} from '@c15t/react'
import type { Locale } from '@libraries/i18n'
import { useMemo, type ReactNode } from 'react'

const privacySettings = {
  'en-US': 'Privacy settings',
  'es-US': 'Configuración de privacidad',
  'he-IL': 'הגדרות פרטיות',
} satisfies Record<Locale, string>

/** Browser consent shared by the public site and /app on the same origin. */
export function WebConsent({
  children,
  locale,
  backendURL = '/api/c15t',
}: {
  children: ReactNode
  locale: Locale
  backendURL?: string
}) {
  const mode = useMemo(() => hosted({ backendURL: backendURL.trim() || '/api/c15t' }), [backendURL])

  return (
    <ConsentProvider
      options={{
        mode,
        storageConfig: { storageKey: 'c15t', crossSubdomain: false },
        overrides: { language: locale.split('-')[0] },
        consentCategories: ['necessary', 'measurement'],
        disableAnimation: true,
      }}
    >
      {children}
      <ConsentBanner />
      <ConsentDialog />
      <footer className="p-4 text-center text-sm">
        <ConsentDialogLink>{privacySettings[locale]}</ConsentDialogLink>
      </footer>
    </ConsentProvider>
  )
}
