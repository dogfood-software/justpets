import Image from 'next/image'
import SideBackground from '@public/dog-hand-up.jpg'
import Wordmark from '@public/wordmark.svg'
import { useLocale, useTranslations } from 'next-intl'
import { LoginClientPage } from './page.client'
import { Link } from '@/features/i18n/navigation'
import { Icon } from '@web/ui'
import { faArrowLeft, faCopyright, faGlobe } from '@web/ui/icons/solid'
import { nativeName } from '@libraries/i18n'
import React, { Suspense } from 'react'

export const instant = false

export default function LoginPage() {
  const t = useTranslations('site.pages.login')
  const locale = useLocale()

  return (
    <main className="flex flex-row-reverse h-screen gap-4">
      <section
        id="form"
        className="flex flex-col items-center-safe w-full justify-center-safe gap-2 lg:w-2/3 p-8"
      >
        <Suspense fallback={null}>
          <div className="flex grow items-center justify-center">
            <div className="max-w-118 flex flex-col gap-4 bg-white dark:bg-gray-800 p-8 rounded-xl">
              <Link
                href="/"
                className="font-italic hover:underline focus-visible:outline font-semibold"
              >
                <Icon icon={faArrowLeft} invertRTL /> {t('back')}
              </Link>
              <h1 className="text-4xl font-bold">{t('title')}</h1>
              <p>
                {t('subtitle')}{' '}
                <PageLink href="/blog/why-we-have-no-passwords">{t('link')}</PageLink>
              </p>
              <LoginClientPage />
              <hr className="grow border-gray-400" />
              <p className="text-sm text-muted">
                {t.rich('terms', {
                  terms: (chunks) => <PageLink href="/legal/terms">{chunks}</PageLink>,
                  privacy: (chunks) => <PageLink href="/legal/privacy">{chunks}</PageLink>,
                })}
              </p>
            </div>
          </div>
        </Suspense>
        <footer className="flex justify-between w-full text-sm">
          <span>
            <Icon icon={faCopyright} /> Dogfood Software LLC
          </span>
          <span>
            <Icon icon={faGlobe} /> {nativeName(locale)}
          </span>
        </footer>
      </section>

      <section
        id="cta"
        className="relative hidden lg:flex items-center-safe justify-center-safe grow overflow-hidden"
      >
        <Image
          alt="Cat Raising a Hand"
          src={SideBackground}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, (min-width: 768px) 33vw, 0px"
          className="object-cover rtl:-scale-x-100"
          placeholder="blur"
        />

        {/* Overlay content goes here; needs to sit above the image */}
        <div className="relative z-10 h-full w-full grow text-white dark:bg-green-900/80 bg-green-600/80 flex items-center-safe justify-center-safe">
          <Wordmark height={50} className="*:fill-white" />
          {/* <Image src={Wordmark} height={50} alt="JustPets" /> */}
          {/* CTA text */}
        </div>
      </section>
    </main>
  )
}

function PageLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link className="font-italic hover:underline focus-visible:outline font-semibold" href={href}>
      {children}
    </Link>
  )
}
