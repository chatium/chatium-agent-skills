import { jsx } from '@app/html-jsx'
import { getEnabledAuthProviders } from '@app/auth/provider'
import SignIn from './SignIn.vue'
import { getTelegramOauthUrl } from '@users/sdk/auth'

function localReturnPath(value: unknown): string {
  if (typeof value !== 'string') return '/'
  try {
    // The platform decodes back once more after confirming the login.
    for (const path of [value, decodeURIComponent(value)]) {
      if (!path.startsWith('/') || path.startsWith('//') || /[\\\u0000-\u001f]/u.test(path)) return '/'
    }
    return value
  } catch {
    return '/'
  }
}

export const signInPage = app.get('/', async (ctx, req) => {
  const providers = await getEnabledAuthProviders(ctx)
  const back = localReturnPath(req.query.back)
  let telegramUrl: string | undefined
  if (providers['telegram-auth']) {
    try {
      telegramUrl = await getTelegramOauthUrl(ctx, { back })
    } catch {
      // A broken Telegram connection must leave other methods available.
    }
  }

  return (
    <html lang={ctx.lang}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{ctx.t('Authorization')}</title>
      </head>
      <body style="margin:0">
        <SignIn phone={!!providers.Sms} email={!!providers.Email}
          back={back} telegramUrl={telegramUrl} />
      </body>
    </html>
  )
})
