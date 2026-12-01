import Image from 'next/image'
import './styles.css'
import { Header } from '@/components/navigation/header'
import { Link } from '@/features/i18n/navigation'
import { buttonVariants } from '@web/ui/styles'

export default async function HomePage() {
  return (
    <>
      <Header
        loginButton={
          <Link className={buttonVariants()} href="/login">
            Login
          </Link>
        }
      />
      <div className="content-center w-screen h-screen text-center">
        <main>
          <picture className="inline-block">
            <source srcSet="https://raw.githubusercontent.com/payloadcms/payload/main/packages/ui/src/assets/payload-favicon.svg" />
            <Image
              alt="Payload Logo"
              height={65}
              src="https://raw.githubusercontent.com/payloadcms/payload/main/packages/ui/src/assets/payload-favicon.svg"
              width={65}
            />
          </picture>
          <h1>Work in Progress</h1>
        </main>
      </div>
    </>
  )
}
