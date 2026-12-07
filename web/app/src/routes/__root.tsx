import { Outlet, createRootRoute } from '@tanstack/react-router'

import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { UIProviders } from '@web/ui/provider'
import { WebConsent } from '@web/ui/consent'

import '../styles.css'

import { useDetectedLocale } from '#/features/i18n/hooks/use-locale'
import { I18nProvider } from '#/features/i18n/components/provider'

export const Route = createRootRoute({
  component: RootComponent,
})

function RootComponent() {
  const locale = useDetectedLocale()

  return (
    <>
      <I18nProvider locale={locale}>
        <UIProviders locale={locale} disableScripts>
          <WebConsent locale={locale} backendURL={import.meta.env.VITE_C15T_BACKEND_URL}>
            <Outlet />
          </WebConsent>
        </UIProviders>
        <TanStackDevtools
          config={{
            position: 'bottom-right',
          }}
          plugins={[
            {
              name: 'TanStack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
          ]}
        />
      </I18nProvider>
    </>
  )
}
