# Secrets

Keep API keys, client secrets, OAuth tokens and TLS client keys in `@app/secrets`, never in source, Heap or settings files. Values are encrypted by the platform and belong to the account the code runs in; an installed app sees only its own secrets there. Server code only: the browser runtime refuses secret references.

```ts
import { deleteSecret, getSecret, secret, secretRef, setSecret } from '@app/secrets'
```

## Modes and allowed hosts

- `readable` ("Code access" on the Secrets page) — server code reads the value with `getSecret(ctx, name)` (null when it does not exist). It takes no `allowedHosts` and no narrowed `allowedIn` (`setSecret` throws). Use it only for a value the code needs as a string: a signing key for an HMAC, a value put into a computed signature. A `secretRef` to it also works, for any host and any place of a request — nothing restricts where it goes.
- `refOnly` ("HTTP requests only") — code never sees the value: `getSecret` throws, the code passes `secretRef(name)` into `@app/request` and the platform substitutes the value right before sending. The default choice for everything that is only sent to an API: private keys, API keys, client secrets, and OAuth tokens too — the code can still replace a token with `setSecret` without being able to read it. Its value is never shown again, neither to the code nor on the Secrets page, and it can't be switched back to `readable`. It is still sent to every allowed host, so whoever manages the secrets decides where it goes.
- `allowedHosts` — where a reference may be sent: exact host names (`api.example.com`) or `*.example.com` for subdomains; empty means nowhere. Checked for every reference, a client certificate included, and on every redirect. A request with references must use `https`, on every redirect too, and can't reach private or loopback addresses.
- `allowedIn` — places of the request a reference may be used in: `url` (`url`, `searchParams`), `header` (headers, `username`, `password`), `body` (`body`, `json`, `form`), `tls` (`https.certificate`, `https.key`); all of them by default. Narrow it to what the secret is for: `['tls']` for a client key, `['header']` for an API token.

`setSecret(ctx, name, value, { mode, allowedHosts, allowedIn })` creates a secret with these options (defaults: `readable`, no hosts, every place; hosts and places only with `mode: 'refOnly'`) or, when it exists, replaces only its value — the other options stay as an admin set them. The replaced value is kept: it can be restored on the Secrets page, the code can't read it. `expiresAt` (a `Date`) says when the value being written stops being valid; unlike the other options it applies on every call, and a value written without it has no expiry. `getSecretInfo(ctx, name)` returns `{ mode, expiresAt, updatedAt }` without the value, or `null` when there is no such secret — for a `refOnly` secret too, which is how the code knows when to refresh a token it can't read. The platform does not act on the expiry: an expired secret is still sent. In a project set up earlier run `chatium get-typings` once to get the typings of `@app/secrets`. The developer panel page `/app/dev/secrets` is where secrets are created and their values, modes and hosts changed. The full page (the list, settings, history) is for the account Owner and those the Owner assigns the Secrets manager role; whoever may run account code sees there a short list of the secrets of the account’s own code and does with them what `@app/secrets` lets that code do. Ask the user to put credentials there rather than pasting them into code or chat.

Whoever may run account code reads the secrets it reads: a `chatium exec` snippet gets the value of every `readable` secret through `getSecret`, and with `--write` sets and deletes secrets. A `refOnly` secret stays unreadable there too, so use `refOnly` for a credential that people who only run code must not see.

Whoever may manage secrets and change code (`system:code:commit`; the permissions to read or run code are not enough) also manages them from the terminal with `chatium secrets` (CLI 3.27.0 or newer): `list`, `log <name>`, `create <name>`, `set <name>`, `settings <name>`, `restore-previous <name>`, `delete <name>`. A user who may only run account code, as `chatium exec` does, has `list` and `info <name>`, and with the right to run it with `--write` also `create`, `set` and `delete` (CLI 3.33.0 or newer): in the account’s own code, always a secret the code may change, never one marked “Only admin changes”; the other commands answer `AccessDeniedError`. For such a user `list` shows the account’s own code only, without the allowed hosts; the code itself has no list of secrets. `info <name> [--json]` (CLI 3.33.0 or newer for everybody, as is `--expires-at`) prints the mode, the expiry and the last change. `--expires-at <ISO date>` on `create` and `set` stores the expiry of the value being written; without it the value has none. The CLI never shows a value. `create` and `set` take the value from a hidden prompt, or from a file or stdin with `--value-file <path|->` — never from a command argument. The prompt takes one line, so a certificate or a key goes through `--value-file`:

```sh
chatium secrets create BANK_TOKEN --ref-only --host api.bank.example --allow-in header
chatium secrets create client.key --value-file ./client.key --ref-only --host api.bank.example --allow-in tls
```

Do not ask the user for a secret value in chat and do not write it into a file yourself. Either the user runs `chatium secrets create <name>` in their own terminal, or you run it with `--value-file` on a file the user already has (a downloaded certificate or key). Without a terminal the hidden prompt is unavailable, and `delete`, `restore-previous` and `settings --code-managed` need `--yes`: pass it only when the user asked for that change.

A secret an admin marks "Only admin changes" (on by default when whoever manages the secrets creates one on that page, or with `chatium secrets` if they may also change code) can still be read or referenced per its mode, but `setSecret` and `deleteSecret` throw. A token the code refreshes must be a secret the code may change: either the code creates it, or the admin unticks that box.

## References in requests

`secretRef(name)` is accepted in place of any string in `@app/request` options: `url`, header values, `searchParams`, `json` and `form` values, `body`, `username`, `password`, `https.certificate`, `https.key`. The `secret` tagged template builds a string with secrets inside.

```ts
import { request } from '@app/request'
import { secret, secretRef } from '@app/secrets'

const response = await request({
  url: 'https://api.example.com/v1/items',
  headers: { Authorization: secret`Bearer ${secretRef('example.accessToken')}` },
  responseType: 'json',
})
```

A missing secret, a place outside its `allowedIn` or a host outside its `allowedHosts` fails the request. Values never reach the code: if the server echoes one back, the response URL, headers, body and errors carry `[secret]` instead (a JSON body stays valid JSON). A request with references can't set a response `encoding` other than UTF-8.

Limits: a name is 1–128 characters of `A-Z a-z 0-9 _ . -`; a value is 4 to 65 536 characters (a shorter one would not be hidden in a response that echoes it). A `secret` template may contain another `secret` template.

## Mutual TLS with a PKCS#12 certificate

`https.certificate` and `https.key` take PEM. Convert a `.p12` container once, outside Chatium, and store both parts as `refOnly` secrets with the API host in `allowedHosts`:

```sh
openssl pkcs12 -in client.p12 -clcerts -nokeys -out client.crt
openssl pkcs12 -in client.p12 -nocerts -nodes -out client.key
```

Add `-legacy` to both commands when OpenSSL 3 refuses an old container. Server certificates must chain to a root the platform trusts; report a TLS verification error to the user instead of disabling verification.

```ts
const tls = { certificate: secretRef('bank.crt'), key: secretRef('bank.key') }
await request({ url: 'https://api.example.com/statement', https: tls, responseType: 'json' })
```

## Refreshing OAuth tokens

In this example, bind the refresh token and client secret to the token endpoint host (`body`), and the access token to the resource API host (`header`). Keep the tokens as `refOnly` secrets: the code replaces them with `setSecret` and passes them by reference, and never reads them back. Refresh lazily under a lock; a refresh token that rotates must never be used by two refreshes at once.

```ts
import { HTTPError, request } from '@app/request'
import { getSecret, getSecretInfo, secret, secretRef, setSecret, type SetSecretOptions } from '@app/secrets'
import { runWithExclusiveLock } from '@app/sync'

const tokenHost = 'auth.example.com'
const apiHost = 'api.example.com'
// applied when the code creates the secret; an existing one keeps what an admin set
const accessTokenOptions: SetSecretOptions = { mode: 'refOnly', allowedHosts: [apiHost], allowedIn: ['header'] }
const refreshTokenOptions: SetSecretOptions = { mode: 'refOnly', allowedHosts: [tokenHost], allowedIn: ['body'] }

async function ensureAccessToken(ctx: app.Ctx, force = false): Promise<void> {
  // the lock outlives a slow token call (default maxDurationMs is 30 s)
  await runWithExclusiveLock(ctx, 'example.oauth', { timeoutMs: 30_000, maxDurationMs: 70_000 }, async ctx => {
    // the token can't be read, its expiry can: written with the token, in one call
    const info = await getSecretInfo(ctx, 'example.accessToken')
    if (!force && info && (info.expiresAt === null || Date.now() < info.expiresAt.getTime() - 5 * 60_000)) return

    const { body: tokens } = await request<{ access_token: string; refresh_token?: string; expires_in?: number }>({
      url: `https://${tokenHost}/oauth/token`,
      method: 'post',
      form: {
        grant_type: 'refresh_token',
        refresh_token: secretRef('example.refreshToken'),
        client_id: (await getSecret(ctx, 'example.clientId'))!,
        client_secret: secretRef('example.clientSecret'),
      },
      responseType: 'json',
    })
    // The rotated refresh token first: it can't be obtained again if a later write fails. A provider that does not
    // rotate echoes the old one, which the platform hides as `[secret]`: keep the stored one then.
    if (tokens.refresh_token && tokens.refresh_token !== '[secret]') {
      if (tokens.refresh_token.includes('[secret]')) throw new Error('Refresh token was partially redacted')
      await setSecret(ctx, 'example.refreshToken', tokens.refresh_token, refreshTokenOptions)
    }
    if (tokens.access_token.includes('[secret]')) throw new Error('Access token was redacted')
    await setSecret(ctx, 'example.accessToken', tokens.access_token, {
      ...accessTokenOptions,
      expiresAt: typeof tokens.expires_in === 'number' ? new Date(Date.now() + tokens.expires_in * 1000) : undefined,
    })
  })
}

async function listItems(ctx: app.Ctx) {
  await ensureAccessToken(ctx)
  const fetchItems = () =>
    request({
      url: `https://${apiHost}/v1/items`,
      headers: { Authorization: secret`Bearer ${secretRef('example.accessToken')}` },
      responseType: 'json',
    })
  try {
    return await fetchItems()
  } catch (err) {
    if (!(err instanceof HTTPError) || err.response.statusCode !== 401) throw err
    await ensureAccessToken(ctx, true)
    return fetchItems()
  }
}
```

- The new tokens come in a response, so the code sees each of them once, before it stores them. After that nothing reads them: not the code of a later request, not the Secrets page.
- The response filter replaces occurrences of referenced values even inside a new token. Keep the stored refresh token on an exact `[secret]` echo. Reject any other token containing the marker before storing it.
- Use `readable` only where the code computes with the value (an HMAC signing key). `example.clientId` above is readable because it is not secret. Don't keep state that is not a credential in secrets: an expiry goes into `expiresAt` of the secret it describes, anything else into Heap.
- When the provider omits `expires_in`, reuse the access token until the API returns `401`. If the refresh token can expire from disuse, keep it alive with a self-rescheduling [job](jobs.md) that calls `ensureAccessToken(ctx, true)` before the inactivity deadline.
- For the account’s own code, seed the initial refresh token from the provider using `chatium secrets create example.refreshToken --ref-only --host auth.example.com --allow-in body --code-managed`. For an installed app, create it from the app’s own authorized setup flow with `setSecret(ctx, 'example.refreshToken', value, refreshTokenOptions)`. CLI `create` targets the account’s own code. Keep credentials that the code never rewrites admin-managed.

If the provider requires mTLS, add the [client certificate and key](#mutual-tls-with-a-pkcs12-certificate) to the `https` options of each request that requires them. Give both secrets the `tls` placement and allow the host of each endpoint that receives that certificate.
