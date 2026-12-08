# Notifications for administrators and staff

Use this mechanism whenever the requested feature must notify account administrators, employees, or other Staff+ users. It applies to **any server-side account code, workspace, application, or plugin**: a landing-page form, a new request or booking, a failed payment, a finished generation, an automation action, or a background job. The user need not say “Store notifications”: the public `@store/sdk` is the standard entry point for staff notifications throughout Chatium, not an API limited to code inside Store.

**Only account staff and administrators (Staff+), never ordinary users or customers.** A customer confirmation or broadcast is separate and uses the relevant Sender/Mailings API. A landing page view, button click, or routine technical operation is not by itself a reason to notify. Notifications complement saving the business record and capturing its CRM event; they do not replace either. Establish the responsible staff user or role before sending.

## Choose the notification API first

- Use `sendNotification` from `@store/sdk`. Store handles the source, history, notification center, enabled delivery channels, and personal preferences. A work queue can coexist with notifications; it is not a replacement when the user requested an alert.
- Do not create or update platform messages directly with `@app/feed` or `@app/inbox`, create notification/delivery tables, or send staff alerts directly through e-mail/Sender to recreate this feature. Those lower-level APIs are for tasks that actually implement a chat client or the notification subsystem itself.
- If `@store/sdk` or a method is missing from local typings, refresh the project's dependencies/typings or report the missing integration. Do not fall back to a homemade notification system.

## Producer API

Inspect the target project's current `@store/sdk` declarations before coding. Use `sendNotification(ctx, input)` for a form or application event. Store adds or updates an event in the recipient's notification history and delivers it through the enabled channels. Account code **must** pass `source: { key, title? }`; a plugin may omit it to use the whole plugin as the source, or pass it to create a separately configurable source. The namespace always comes from the authenticated caller, not input. Never write Store data directly.

Chat and Sender already maintain their own notifications. Do not duplicate their messages by sending them through Store again; Store notification preferences do not control native Chat/Sender messages.

The method returns `{ dispatchId, state: 'queued' | 'skipped', eligibleCount, inboxCount, emailCount, telegramCount, filteredCount, unknownCount }`. `eligibleCount` counts unique recipients with an enabled available channel; the three channel counters count planned deliveries. `queued` means scheduled, not delivered; `skipped` means no eligible recipients remained. It does not promise a native/mobile push.

The handler transport adds `handlerCount`, counting scheduled user/handler
pairs. It does not change the unique-recipient meaning of eligibleCount.

All four channel preferences (`inbox`, `email`, `telegram`, `app`) are enabled by default, except types declared with `defaultEnabled: false`; explicit recipient choices take precedence. Selected `handlers` arrays are independent of this flag. The `inbox` channel is labeled **Notifications** / **Уведомления** in the UI; keep its technical key unchanged. Native app delivery is not implemented yet and its control is hidden; `app` currently stores only a preference. E-mail requires a confirmed staff e-mail address; without one, the notification center still works independently. The sender is `notifications@chatium.ai` on the US cluster and `notifications@chatium.ru` elsewhere. Enqueuing a letter does not prove receipt in the mailbox.

### E-mail prerequisites

Before implementing an e-mail-only request or diagnosing missing staff mail, check `ctx.user.confirmedEmail` for the requesting user (for another authorized staff recipient, check their confirmed identity through the users API). An address in extended profile/CRM data is not proof of confirmation. `getNotificationSettings` returns channel preferences, not e-mail verification; `channels.email: true` does not mean the address exists. Without a confirmed address Store skips e-mail, while other available channels can still return `queued`; `emailCount: 0` is expected.

If the user says “send notifications to name@example.org”, the SDK has no arbitrary-address parameter. Show the currently confirmed address, if any, and explain that the requested address must be added and confirmed by the user in **their profile**, `/app/users/me` in the current account (`ctx.account.url('/app/users/me')`). Do not claim it was changed, set contact data to simulate verification, or send the staff alert through Sender/direct mail instead. After the user confirms the address, enable the requested source/type's e-mail preference only if requested; then test with permission. Example response: “Для писем нужен подтверждённый адрес профиля. Добавьте и подтвердите его в своём профиле, затем включите e-mail в настройках доставки”. Do not launch a delivery-debugging workflow or blindly resend before this check.

### Mail correlation IDs

With `@store/sdk sendNotification`, provide the business event `id` and optional `typeKey` as usual. Store generates the mail `originId`. For example, `payment.succeeded` is a valid type key.

For direct calls to `@app/email.sendEmail`, an explicit `originId` must contain 1–64 characters from `A–Z`, `a–z`, `0–9`, `-` and `:` (`/^[A-Za-z0-9:-]{1,64}$/`). Validate before sending. A rejected value prevents queue admission, so correct the value before trying again. For a compound key, use the 64-character SHA-256 hex digest of a stable tuple such as `[eventId, recipientId, sendOperationId]`. Reuse the ID for retries of the same send and use a new operation key for a new send. Treat `originId` as correlation and handle deduplication separately.

### Summaries for high-volume events

For registrations, orders, and similar bursts, use a background job to query saved business records for a closed interval such as the previous five minutes. Compute the count, sums by currency, or other useful totals in the source code. Send one `sendNotification` per interval and intended audience, link it to the list of records, and skip empty intervals. Register a stable summary type such as `orders.summary` in the manifest. Use the interval start and any audience partition in `id`, and ensure your job does not send the same summary twice. A repeated `id` can still generate another email.

Store allows 15 calls from the same source to the same recipient in each fixed minute. The recipient is counted once across enabled channels and event types. A source also has a separate limit of 1,000 deliveries per minute in the account. Each enabled channel delivery and each selected handler call counts toward that total. If either limit is exceeded, the whole call fails before queueing with `STORE_NOTIFICATION_RATE_LIMIT_EXCEEDED` in the error message. Keep the original business operation saved and aggregate future events into summaries. Do not retry a rejected call or split the same flow across source keys to bypass the limit.

### Telegram connection

Telegram is an independent channel, enabled by default but unavailable until connected. The staff user connects the notification bot from **All notifications → Delivery settings**, presses Start, returns to Store and confirms the displayed Telegram profile. Confirmation makes delivery available for already enabled categories; explicit opt-outs remain unchanged. Store handles this channel too: do not implement a separate bot/webhook or use Sender for these staff alerts. The public settings result includes `telegram` availability, connection status and the current/pending profile; no bot credentials. `channels.telegram` and per-type `telegram` overrides are booleans; an omitted Telegram source setting means true. An enabled preference cannot deliver without a confirmed active connection. Switching these preferences does not connect/rebind a Telegram profile; that is the user's settings UI flow.

## Send a new event

Call on the server after the business record has been saved. Use a stable, event-specific `id`: the same `id` updates the notification history message rather than adding a duplicate; distinct submissions need distinct IDs. A new SDK call with the same ID can still send another e-mail: sent letters cannot be updated, and exactly-once e-mail delivery is not guaranteed. After an ambiguous failure, do not retry blindly: the first call may have succeeded. Reconcile with the recipient before sending another letter. Point `url` to an authorized detail page if one exists. Do not put secrets or unnecessary customer data into the title/text or URL.

```ts
import { sendNotification } from '@store/sdk'

// Reuse this definition in the notification settings manifest below.
const notificationSource = { key: 'requests', title: 'Заявки' }

// After successfully saving the application as `request`:
const result = await sendNotification(ctx, {
  id: `request:${request.id}`,
  source: notificationSource,
  recipients: { userIds: [responsibleStaffUserId] },
  typeKey: 'request.created',
  title: ctx.t('New request'),
  text: ctx.t('A new request is ready for review'),
  url: `/admin/requests/${request.id}`,
  // IDs of the business records this notification refers to.
  data: { requestId: request.id, responsibleUserId: responsibleStaffUserId }
})
```

The example works in account code as well as application/plugin server code. Use the real detail route: an account might use `/admin/requests/...`, while an application might use `/app/my-app/requests/...`. `source.key` is a local stable key, not the fully qualified `sourceKey` returned by the settings SDK. Account sources and plugin sources are isolated; different plugins cannot select each other's namespace. Missing `source.key` in account code throws `STORE_NOTIFICATION_SOURCE_KEY_REQUIRED`. Keys start with a Latin letter and contain only letters, digits, `.`, `_`, `-`, up to 80 characters. Optional `source.title` is up to 120 characters; without it the local key is shown (default plugin source: its slug). Reuse the source key/title in the manifest and each send so settings and notification labels match. Do not infer identity from a workspace title, folder or URL.

`recipients` accepts either `{ userIds: string[] }` or `{ accountRoles: ('Staff' | 'Admin' | 'Developer' | 'Owner')[] }`, not both in one call. Eligibility depends on the recipient's Staff+ role in the current account. The same rule applies to people and bots. Role targeting matches the exact roles listed. Explicit input accepts at most 500 IDs; after role expansion and Staff+ filtering, before channel preferences, at most 100 recipients may remain. Above 100 the whole call fails with `STORE_NOTIFICATION_RECIPIENT_LIMIT_EXCEEDED` in the error message. See [sending limits and summaries](#summaries-for-high-volume-events) for frequent events. Do not split a large audience into batches just to evade these limits; raise a bulk-delivery requirement separately.

To notify the author of a record, pass the saved author's account user ID as `recipients: { userIds: [authorUserId] }`. Store applies the same delivery preferences to each recipient. Email needs a confirmed address, Telegram needs a confirmed connection, and programmatic delivery needs a selected handler.

`id`, `title`, and `text` are required; `typeKey` and `url` are optional. Without a `typeKey`, Store uses `general`. A URL may be relative or HTTP(S); prefer an in-app route whose handler checks access. Keep the primary workflow's error semantics explicit: a Store dispatch error should not silently duplicate a saved form on retry. Log a non-critical notification failure, or surface it when delivery is an explicit product requirement.

### Event metadata

Use optional `data` primarily for **IDs of entities related to the notification**:
`requestId` and `formId` for a submission, `paymentId` and `orderId` for a payment,
or the relevant task/responsible-user IDs. Use real IDs from saved records. For
example, `{ requestId: 'request-42', formId: 'form-7' }` lets a receiver load the
original submission without parsing title/text or URL. These are producer-defined
fields, not required Store fields. Add event attributes when useful; do not copy
the full business record into metadata.

The exported `NotificationData` type is a JSON object with strings, finite numbers,
booleans, null and nested arrays/objects, up to 16,384 serialized characters. If a
receiver needs an action selector, agree on a string key such as
`actionKey: 'request.review'` and resolve it in the receiver's code. Do not put an
executable `FunctionRouteRef` into data: restoring function references is not part
of this JSON contract. Entity IDs/action keys are not authorization. Dates are ISO
strings; functions, undefined, BigInt and cycles are unsupported. Metadata stays
with the notification, is not rendered in e-mail/Telegram text, and is not a place
for secrets or unnecessary personal data. A same-ID send replaces the whole
object; omitting `data` removes previous metadata.

For user-selected **programmatic delivery** with this data and an explicit
recipient, see [Notification handlers](notification-handlers.md). That transport
uses the same sendNotification producer API, not a new send method.

With programmatic delivery, **every recipient-selected handler receives the whole data
object**, including handlers from a different application/provider. Do not treat
it as private Feed metadata. Choose metadata appropriate for the intended staff
recipient and their selected integrations; never include secrets or credentials.

### Recipient language

Store uses each recipient's profile language, falling back to Russian on the main cluster and English on US. System e-mail/Telegram labels are translated independently of the producer's language. For multilingual event content, optionally supply up to 10 `translations` variants:

```ts
// Alongside the required fallback title/text in sendNotification input:
translations: {
  ru: { title: 'Новая заявка', text: 'Заявка готова к обработке' },
  en: { title: 'New request', text: 'A request is ready for review' }
}
```

Each variant has the same title/text limits as the fallback (160/4000 characters). Selection is exact language code, then base language (`ru-RU` → `ru`), then the required fallback strings. Language keys accept `-` or `_`, are case-insensitive, and duplicate normalized keys are rejected. The selected content is used for all enabled channels for that recipient and is saved in their history; changing the profile language does not translate existing history. Store never auto-translates arbitrary text. A producer's `ctx.t` call before dispatch only renders in that caller's language, not in all recipients' languages.

## Register notification settings

Use **the same static declaration in account/workspace code and plugins**: `app.manifest('@store/notification-types', notificationTypesManifest, value)`. Import `notificationTypesManifest` from `@store/sdk`; passing it as the second argument type-checks `{ version, key?, title?, items?, groups? }`. The optional exported `NotificationTypesDeclaration` type can annotate shared declaration data. Account declarations require `key`; plugin declarations may omit it for the default plugin source. Only valid declared sources appear in settings, before their first notification. A source without a manifest can send using defaults, but is not configurable. Do not create a fake plugin for account code.

No categories are required. For common delivery controls in account code:

```ts
import { notificationTypesManifest } from '@store/sdk'

const notificationSource = { key: 'requests', title: 'Заявки' }
app.manifest('@store/notification-types', notificationTypesManifest, {
  ...notificationSource,
  version: 'v1',
  groups: []
})
```

The declaration contains only static data; for build-time restrictions and general SDK declaration rules, read [Manifests](manifests.md). Notification declarations need no RouteRefs.

Pass the object, not `null`, `undefined`, or `{}`. Use optional top-level `items` for a **flat list**, `groups` for collapsible groups, or both. Group/item keys are stable and have the same format as a source key. Item keys must be unique across the entire schema and match the sent `typeKey`. At most 20 groups and 100 types total; a declared group must not be empty. Duplicate source keys in the same caller namespace are invalid; declare distinct keys for separate sources. Without `typeKey`, the send uses `general`. Unknown types inherit the source channel settings.

`defaultEnabled` is an optional boolean on each item, in either the flat list or a
group. False is supported: the type starts off in all four boolean channels until
the user enables it, even if the source is generally enabled. True or omission
uses normal source inheritance. Explicit per-type choices take precedence.
Enabling a whole source channel also enables its default-disabled types. The
separate `handlers` ID selection does not use this flag.

Titles accept plain strings or static `t(...)` markers from `@app/i18n`. Store resolves markers for the settings viewer; do not use `ctx.t` inside a manifest. The send API's `source.title` still requires a ready string, e.g. `{ key: 'requests', title: ctx.t('Requests') }`, not the marker tuple.

```ts
import { t } from '@app/i18n'
import { notificationTypesManifest } from '@store/sdk'

app.manifest('@store/notification-types', notificationTypesManifest, {
  version: 'v1',
  key: 'requests', // Optional for a plugin; required for account code.
  title: t('Requests'),
  items: [{ key: 'request.created', title: t('New requests') }],
  groups: [{
    key: 'processing',
    title: t('Processing'),
    items: [{
      key: 'request.completed',
      title: t('Completed requests'),
      defaultEnabled: false // The user explicitly enables this type when wanted.
    }]
  }]
})
```

## Configure personal and role settings

Use these server-side `@store/sdk` methods **only at the user's explicit request, from account/Workspace code**. Plugins are rejected by the server, including calls for their own source and calls under an Owner's context. Do not opt users in or out as a hidden part of implementing a form or sending a notification. All settings methods require an authenticated real Staff+ user’s context in the current account. A nested `profile.userId` can select another real Staff+ employee only when the acting Admin+ may edit that employee’s actual system role. Top-level `userId` and `accountId` are rejected; clients, bots and anonymous contexts are rejected. An agent tool must retain the requesting human's authorized context, not construct or impersonate one. `sendNotification` and manifest registration are still available in plugins.

```ts
import { getNotificationSettings, updateNotificationSettings, resetNotificationSettings } from '@store/sdk'

const settings = await getNotificationSettings(ctx)
// Inspect settings.sources for application keys, titles, schemas and choices;
// settings.workspaces contains registered account/workspace sources with the same schema.

// User asks: "Disable Pay e-mails, keep the notification center unchanged."
const updated = await updateNotificationSettings(ctx, {
  sourceKey: 'app:pay', // Use a sourceKey returned by getNotificationSettings.
  channels: { email: false }
})

// User asks to re-enable e-mail only for payment refunds.
await updateNotificationSettings(ctx, {
  sourceKey: 'app:pay',
  typeKeys: ['payment.refunded'], // Use keys from the returned schema.
  channels: { email: true }
})

// Administrator asks: "Disable Pay e-mails by default for Staff."
const profile = { scope: 'role', role: 'Staff' } as const
const staffSettings = await getNotificationSettings(ctx, { profile })
await updateNotificationSettings(ctx, {
  profile, sourceKey: 'app:pay', channels: { email: false }
})

// Current user asks to follow their role again for this source.
await resetNotificationSettings(ctx, { sourceKey: 'app:pay' })
// Administrator asks to restore platform defaults for this role/source.
await resetNotificationSettings(ctx, { profile, sourceKey: 'app:pay' })

// Administrator asks to configure a real employee they may edit.
await updateNotificationSettings(ctx, {
  profile: { scope: 'user', userId: employeeId },
  sourceKey: 'app:pay', channels: { email: false }
})
```

- `getNotificationSettings(ctx, { profile? }?)` returns `{ sources, workspaces, schemasUnavailable, telegram, profile }`. Both arrays have the same entry contract: `sourceKey`, title, `channels: { inbox, email, telegram, app }`, per-type `typeOverrides`, and `schema` with `items`/`groups` arrays. `sources` contains plugin sources; `workspaces` contains account sources, not an inferred workspace inventory. Use returned `sourceKey` unchanged in settings calls; use the local `source.key` when sending. If discovery failed, do not assume missing settings were reset.
- The result also includes `handlers` and `handlersUnavailable`, and source/type choices may contain `handlers: string[]`. See [Notification handlers](notification-handlers.md); this selection defaults to `[]`, not true.
- `updateNotificationSettings(ctx, { sourceKey, channels, typeKeys?, profile? })` applies immediately and returns the resulting `{ sourceKey, channels, typeOverrides }`, the same settings used by the UI. `channels` must contain at least one boolean `inbox`/`email`/`telegram`/`app`, or a `handlers` ID array; omitted channels and unrelated sources remain unchanged. `app` does not activate native push delivery yet.
- Omit `profile` (or use `{ scope: 'user' }`) for personal settings. `{ scope: 'role', role }` selects defaults for the exact system role: Admin may configure Admin/Staff, Developer may also configure Developer, Owner may configure all four Staff+ roles. Staff may configure only themselves. The same hierarchy applies when selecting an employee via `{ scope: 'user', userId: employeeId }`; the server checks their real current-account identity and role. Custom profiles use `{ scope: 'role', role: 'custom:...' }` under real Admin+. Discover exact IDs in `getNotificationRoleProfiles(ctx).customRoles`, not display names. Read `settings.profile.editableRoles` rather than guessing permissions.
- For each source, priority is the personal choice for the whole source → first configured matching role profile → platform/manifest defaults. `getNotificationRoleProfiles(ctx)` returns `customRoles` and an ordered `priority` of custom IDs plus `system` (the employee’s exact system role). `setNotificationRolePriority(ctx, order)` requires real Admin+ and the complete permutation without duplicates. This order is independent of menu priority. Direct RBAC assignments are read fresh; role defaults do not grant permissions or select recipients. A first personal patch starts from effective role settings and preserves the complete source choice; later role changes do not replace that personal choice. It does not change recipients or override a personal opt-out.
- `resetNotificationSettings(ctx, { sourceKey?, profile? }?)` resets the named source; omit `sourceKey` to reset all registered sources of the selected profile. It returns the complete refreshed settings model. Personal reset restores role inheritance. Removing a role's source override can expose the next matching configured role, then platform/manifest defaults. A single-source reset preserves other sources; all resets preserve messages and confirmed contacts. Setting every channel to true is not a reset. Unknown/unavailable sources are not removed by a whole-profile reset. SDK changes apply immediately; UI copy/reset remains a draft until saved.
- `saveNotificationSettings(ctx, { profile?, preferences })` saves/copies full snapshots for 1–100 registered sources and returns `{ savedSourceKeys, failedSourceKeys }`; handle partial failure. Pass `{ sourceKey, channels, typeOverrides }` or `{ sourceKey, inherit: true }`. Read a permitted donor profile, copy only its preference fields, and save into the selected employee/role; this is a snapshot, not an ongoing link. Do not spread unknown handler IDs to a new source.
- `settings.profile` includes `target`, `ownRole`, `editableRoles`, `customizedSourceKeys`, employee `subject` and (for Admin+) `roleProfiles`. Each source has `settingsOrigin` (`personal`/`role`/`default`), `inheritedOrigin` and `inherited`. Role and other-employee responses omit Telegram connection information; role settings cannot connect anyone's e-mail or Telegram.
- Without `typeKeys`, the change applies to the entire source and clears its per-type exceptions **only for the selected channels**, just like the UI's whole-application toggle. With `typeKeys`, it changes only those types, preserving the source defaults and other types. A supplied list must contain 1–100 known type keys; an empty list is an error, not "all". `general` is also supported.
- To remove one type's personal boolean exception, use false if its schema says `defaultEnabled: false`, otherwise the source's channel value. For handlers, use the source's array (default `[]`).
- A source-wide patch with `{ inbox: true, email: true, telegram: true, app: true }` explicitly enables every type, including default-disabled types; it is not a reset to manifest defaults. Add `handlers: []` only to clear programmatic delivery choices; omission preserves them.
- Account code and the user's settings UI may choose any registered handler provider. Plugins cannot read, update or reset preferences through this SDK; registering a handler never grants it settings access.
- Unknown/unavailable sources and unknown types are rejected without changing settings. The SDK does not accept recipient lists or target another account. Another employee requires explicit `profile.userId` and real Admin+ editing rights. It does not send a test notification or confirm an e-mail address. These settings do not control announcements or native Chat/Sender messages.

After a settings change, inspect the returned result or read settings again and tell the user exactly what changed. Do not claim actual mail delivery merely because e-mail was enabled.

Before claiming the notification integration works, typecheck it with the current `@store/sdk` typings. With permission, send one event to an agreed test staff recipient and check their notification center and/or mailbox: `queued` alone does not prove receipt. Notifications are available to Staff+ in every account with Store. Do not send a real test message without authorization or make this check a condition for accepting unrelated process behavior.

Public reference: [Store SDK and staff notifications](https://dev.chatium.ru/app/knowledge/~/framework-chatium/store-sdk/vozmozhnosti-store-sdk.md), [notification settings and the typed manifest](https://dev.chatium.ru/app/knowledge/~/framework-chatium/store-sdk/nastrojka-uvedomleniy.md). These pages document declarations, sending, employee/role settings and independent notification priorities.
