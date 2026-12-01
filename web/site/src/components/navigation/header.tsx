'use client'

import { cn } from '@web/ui/utils/cn'
import Logo from '@public/wordmark.svg'

import { useScroll, useMotionValueEvent } from 'motion/react'
import { useState } from 'react'
import { Link } from '@/features/i18n/navigation'
import { Button, Icon } from '@web/ui'
import { faBars } from '@web/ui/icons/solid'
// import { appName } from "@platform/ui/lib/shared";

export function Header({ loginButton }: { loginButton?: React.ReactNode }) {
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(false)

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setScrolled(latest > 25)
  })

  return (
    <header className={cn('sticky top-0 z-50 flex w-full justify-center')}>
      <div
        className={cn(
          'bg-background grid grid-cols-[1fr_auto_1fr] gap-4 items-center w-full transition-all duration-250 lg:max-w-[90%] px-6 py-4 max-md:px-4 ',
          scrolled &&
            'lg:max-w-[80%] lg:rounded-full lg:mt-2 lg:px-6 lg:py-3 lg:ps-4 shadow-lg lg:border',
        )}
      >
        <section className="justify-self-start lg:hidden">
          <Button variant="ghost" isIconOnly>
            <Icon icon={faBars} size="lg" />
          </Button>
        </section>
        <section className="justify-self-center sm:justify-self-start flex gap-2 items-center">
          <Link
            href="/"
            className="justify-self-start flex items-center gap-2 hover:scale-105 active:scale-95 transition-all duration-250"
          >
            <Logo height={28} />
          </Link>
        </section>

        <section className="justify-self-center gap-8 hidden lg:flex">
          {/* <Link href="/features">{'Features'}</Link> */}
          <Link href="/resources">{'Resources'}</Link>
          {/* <Link href="/pricing">{'Pricing'}</Link> */}
        </section>
        <section className="justify-self-end">{loginButton}</section>
      </div>
    </header>
  )
}
