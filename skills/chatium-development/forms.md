# Customer forms

For a purchase form, follow [CRM order checkout](crm-orders.md). Create the order with `createDeal`. CRM emits its order and payment events. Keep a separate application record only for business data with its own lifecycle, such as a seat reservation, and link it to the deal via `subject`.

Use the following flow for a lead, registration, booking or another customer action that needs its own record and CRM or analytics event.

1. Validate and save the submission through its own protected or public POST [RouteRef](routing.md#route-convention-and-inputs). Store the application record in Heap before capturing the event.
2. Call `captureCustomerEvent` from `@crm/sdk` with the contacts actually supplied, or `appendUserContacts` for an authenticated user's confirmed contacts.
3. Put display name and UTM attribution in `customer`, the saved Heap row in `linkRecords`, business payload in `payload`, and analytics fields in `metricEventData`. `metricEventData` does not accept generated event fields such as `url`.
4. Use a stable action name such as `registrationCreated` or `bookingCreated`. The full event contract and registration rules are in [События](automations-events.md#запись-события-клиента-capturecustomerevent).
5. When the form sends the customer on to a Telegram, MAX, VK or other bot, build the bot link on the server with `createLinkBucket` from `@crm/sdk`, passing the contacts the customer just entered, and use the `bucket-<id>` start parameter. CRM then attaches the messenger to the same customer when the bot starts. Do not put your own ID into the start parameter and link contacts later in `@sender/message-received`: that customer ends up with two CRM cards. Read [Buckets and linking](sender-linking.md).
6. When the workflow calls for notifying staff about a new submission, identify the responsible Staff+ user or role and use `sendNotification` from `@store/sdk` after saving the record; read [Notifications](notifications.md). This also applies to forms implemented directly in account code. Do not build a notification mechanism yourself with lower-level platform APIs or substitute a work queue for a requested alert. A customer confirmation is a separate message to the customer; a staff notification never substitutes for it.

```ts
import { captureCustomerEvent } from '@crm/sdk'
import Registrations from '../../tables/registrations.table'

export const registrationCreateRoute = app.post('/')
  .body(s => ({
    name: s.string(),
    email: s.string(),
    utmSource: s.string().optional(),
  }))
  .handle(async (ctx, req) => {
    const registration = await Registrations.create(ctx, req.body)
    const captured = await captureCustomerEvent(ctx, {
      event: 'registrationCreated',
      contacts: [{ type: 'email', value: req.body.email }],
      customer: {
        displayName: req.body.name,
        ...(req.body.utmSource ? { utm: { source: req.body.utmSource } } : {}),
      },
      linkRecords: [registration],
    })

    if (!captured.success) ctx.account.log('CRM capture failed', { json: captured })
    return registration
  })
```

The Vue form imports this route and calls `registrationCreateRoute.run(ctx, body)`. On submission in the browser, read the actual query value, for example `new URLSearchParams(window.location.search).get('utm_source') || undefined`, and pass it as `utmSource`. Do the same for other UTM fields that this form accepts. The CRM SDK permits omitted UTM keys; do not fill uncollected keys with `undefined` placeholders or invent attribution. Validate accepted lengths and values in the POST route. Decide explicitly whether CRM failure blocks the form; if a retry can repeat the Heap write, make the creation path idempotent.
