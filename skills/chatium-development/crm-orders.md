# CRM orders and checkout

Use `@crm/sdk` for customer purchases. CRM owns the order, line items, payment attempts, receipts through Pay and payment status. Avoid a duplicate orders table, direct Pay attempts and duplicate writers for `event://crm/deal/created` or `event://crm/deal/paid`. Keep a booking or enrollment when it has its own lifecycle. Pass its server-verified `subject: { heapType, id }` to CRM.

## One paid lesson per signed-in buyer

This form sells a single lesson for 990 RUB, payable in money only. The server fixes the offer and derives the buyer from the session. The “Buy” button submits an empty POST. Retrying the same purchase returns the same order. For repeat purchases use a distinct stable key per submission, such as a verified reservation ID.

```ts
// api/buy.ts
import { requireRealUser } from '@app/auth'
import { ContactType, createDeal } from '@crm/sdk'

export const buy = app.post('/', async ctx => {
  const buyer = requireRealUser(ctx)
  const { deal } = await createDeal(ctx, {
    idempotencyKey: `lesson-intro:${buyer.id}`,
    sourceSystem: 'lesson-shop',
    title: 'Intro lesson',
    contacts: [{ type: ContactType.UserId, value: buyer.id }],
    items: [{ sku: 'intro', name: 'Intro lesson', quantity: 1, price: 990 }],
    currency: 'RUB',
    returnUrl: '/lesson',
  })
  return { id: deal.id, url: `/app/crm/pay?deal=${encodeURIComponent(deal.id)}` }
})
```

In the lesson page submit handler, call `const order = await buy.run(ctx, {})`, save `order.id` in session storage and navigate with `window.location.assign(order.url)`. CRM selects the payment page from the deal, pipeline or account default. Set `paymentPageId` server-side for a specific page. Treat the checkout link as private.

On return to `/lesson`, use the stored ID with `readLesson.query({ id }).run(ctx)`. Treat the ID and the browser's `payment` parameter as untrusted. A new session can recover the same order by submitting the same purchase again. The protected endpoint delivers the lesson only while CRM confirms coverage. This also handles a refund and repeated page loads.

```ts
// api/readLesson.ts
import { requireRealUser } from '@app/auth'
import { ContactType, getDeal } from '@crm/sdk'

export const readLesson = app.get('/')
  .query(s => ({ id: s.string().min(1) }))
  .handle(async (ctx, req) => {
    const buyer = requireRealUser(ctx)
    const view = await getDeal(ctx, { id: req.query.id })
    if (!view || view.deal.sourceSystem !== 'lesson-shop' ||
        !view.contacts.some(c => c.type === ContactType.UserId && c.valueNormalized === buyer.id) ||
        view.items?.length !== 1 || view.items[0].sku !== 'intro') {
      throw new Error('Lesson unavailable')
    }
    const { paymentStatus, amount, currency, paidMoney } = view.deal
    if (!['paid', 'overpaid'].includes(paymentStatus) ||
        currency !== 'RUB' || amount !== 990 || !(paidMoney >= amount)) {
      return { unlocked: false }
    }
    return { unlocked: true, lesson: 'Lesson 1. Start by writing down your learning goal.' }
  })
```

Use a dedicated beneficiary record if the buyer and learner can differ or several people can be linked to one order. For guest forms, validate the submitted contacts and establish ownership before granting private access. Never grant access based on a supplied email or deal ID alone.

## Asynchronous fulfillment

For automatic enrollment or delivery even if the buyer closes the tab, pass a server `app.function` as `paymentCallback` to `createDeal`. Check `callerInfo.type === 'plugin' && callerInfo.appSlug === 'crm'`. Read `getDeal(ctx, { id: body.dealId })` again and check the same product, beneficiary and payment rules. Use an atomic, idempotent grant keyed by deal and benefit. CRM can retry callbacks and report partial payments, refunds and reconciliation without a payment ID. Reconcile access under the product's refund policy. A CRM stage of `won` alone does not establish payment.

For other offers, define which portions of `paidMoney` and `paidInternal` count. Keep `paidTest` out of production fulfillment. [Test a selected order in the current account](payments.md#test-payments-in-the-current-account) and check the intended test result separately.
