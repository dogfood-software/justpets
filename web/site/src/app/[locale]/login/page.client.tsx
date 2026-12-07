'use client'

import { useTranslations } from 'next-intl'
import { Button, Icon, toast, Badge } from '@web/ui'
import { faApple, faFacebook } from '@web/ui/icons/brands'
import { faUserKey } from '@web/ui/icons/solid'
import { authClient } from '@/features/auth/client'
import { useRedirect } from '@/hooks/use-redirect'
import { useEffect, useState } from 'react'
import { useRouter } from '@/features/i18n/navigation'
import { useForm } from '@web/ui/hooks/use-form'
import { useAutoAnimate } from '@formkit/auto-animate/react'

import GoogleIcon from '@public/logos/google.svg'

export function LoginClientPage() {
  const t = useTranslations('site.pages.login')
  const callbackURL = useRedirect()
  const router = useRouter()
  const [pending, setPending] = useState<'apple' | 'google' | 'facebook' | 'passkey' | null>(null)
  const [lastMethod, setLastMethod] = useState<string | null>(null)
  const [animationParent] = useAutoAnimate()

  const _form = useForm({
    defaultValues: { email: '' },
  })

  useEffect(() => {
    // This is to handle hydration
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLastMethod(authClient.getLastUsedLoginMethod())
  }, [])

  async function signInWithSocial(provider: 'apple' | 'google' | 'facebook') {
    try {
      setPending(provider)
      const { error } = await authClient.signIn.social({ callbackURL, provider })
      if (!error) {
        return
      }
      // Gateway / upstream failures often have an empty body — prefer a clear message.
      const isServerError = error.status >= 500
      toast.danger(
        isServerError || !error.message ? t('errors.social-auth', { provider }) : error.message,
      )
    } catch {
      toast.danger(t('errors.social-auth', { provider }))
    } finally {
      setPending(null)
    }
  }

  async function signInWithPasskey() {
    setPending('passkey')
    try {
      const res = await authClient.signIn.passkey({
        autoFill: false,
        // Optional extensions
        // extensions: { credProps: true },
        returnWebAuthnResponse: true,
        fetchOptions: {
          onSuccess(_context) {
            // Redirect to dashboard after successful authentication
            router.push(callbackURL)
          },
          onError(context) {
            toast.danger(context.error.message)
            // Handle authentication errors
            // console.error('Authentication failed:', context.error.message)
          },
        },
      })
      console.log(res)
    } finally {
      setPending(null)
    }
  }

  return (
    <section className="contents" ref={animationParent}>
      <div className="grid grid-cols-2 gap-4">
        <Badge.Anchor>
          <Button
            fullWidth
            onPress={() => signInWithSocial('google')}
            variant="outline"
            size="lg"
            isPending={pending === 'google'}
            className="bg-white border-black text-black grow transition-all flex-wrap min-h-11 h-auto"
          >
            <GoogleIcon className="h-4" />
            {'Google'}
          </Button>
          {lastMethod === 'google' && <LastUsedBadge />}
        </Badge.Anchor>

        <Badge.Anchor>
          <Button
            fullWidth
            variant="outline"
            onPress={() => signInWithSocial('apple')}
            size="lg"
            isPending={pending === 'apple'}
            className="bg-black text-white grow transition-all flex-wrap min-h-11 h-auto"
          >
            <Icon icon={faApple} />
            {'Apple'}
          </Button>
          {lastMethod === 'apple' && <LastUsedBadge />}
        </Badge.Anchor>
        <Badge.Anchor>
          <Button
            fullWidth
            variant="outline"
            onPress={() => signInWithSocial('facebook')}
            size="lg"
            isPending={pending === 'facebook'}
            className="bg-[#1877F2] text-white grow transition-all flex-wrap min-h-11 h-auto"
          >
            <Icon icon={faFacebook} />
            {'Facebook'}
          </Button>
          {lastMethod === 'facebook' && <LastUsedBadge />}
        </Badge.Anchor>
        <Badge.Anchor>
          <Button
            fullWidth
            size="lg"
            onPress={signInWithPasskey}
            isPending={pending === 'passkey'}
            className="grow transition-all flex-wrap min-h-11 h-auto"
          >
            <Icon icon={faUserKey} />
            {'Passkey'}
          </Button>
          {lastMethod === 'passkey' && <LastUsedBadge />}
        </Badge.Anchor>
      </div>
      {/* <div className="flex gap-4 items-center">
        <hr className="grow dark:border-white/60 border-black" />
        <span>or</span>
        <hr className="grow dark:border-white/60 border-black" />
      </div> */}

      {/* <form.AppForm>
        <div className="flex items-end gap-4">
          <form.AppField name="email">
            {(field) => (
              <field.TextInputField
                autoComplete="email"
                autoFocus
                fullWidth
                isRequired
                label={'Enter your e-mail to get a login code'}
                placeholder={'my@email.com'}
                prefix={<Icon icon={faAt} />}
                variant="secondary"
              />
            )}
          </form.AppField>
          <form.SubmitButton label={'Send Code'} icon={faSend} iconInvertRTL />
        </div>
      </form.AppForm> */}
    </section>
  )
}

function LastUsedBadge() {
  const t = useTranslations('site.pages.login')
  return (
    <Badge color="default" className="px-1" size="sm" suppressHydrationWarning>
      {t('last-used')}
    </Badge>
  )
}
