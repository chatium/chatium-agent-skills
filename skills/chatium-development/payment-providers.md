# External Pay providers

Use this reference when implementing a payment provider in account code or a plugin. Ordinary checkout, lists, and fulfillment belong in [payments.md](payments.md). Read the installed `@pay/sdk` types before coding against a provider's current contract.

For internal wallets, bonuses, or tokens, use the existing `pay:internal-balance` provider with a [balance adapter](internal-balance-payments.md), rather than registering an external acquiring provider through `@pay/get-providers`.

## Attempt data and receipts

Declare a provider through `@pay/get-providers`. The provider's `actions.attemptPayment` receives the attempt ID, amount, `customer`, `payer`, and `items`. `payer?: { kind: 'person' | 'company' | 'ip'; name: string; inn?: string; kpp?: string; address?: string }` is the legal payer; `customer` contains the human's contact details. Use `payer` for B2B invoices instead of hiding company details in `customer.firstName`.

An item has `id`, `name`, `quantity`, `price` and optional `vat`, `paymentObject`, `paymentMode`, `measure`, `measureName`, `markingCode`. `measure` is a numeric FFD 1.2 tag 2108 code (`FfdMeasureCode`), while `measureName` is the human-readable unit. Examples: `0` pieces, `71` hours, `70` days, `255` another unit with its label. Convert the numeric code to the payment or cash-register API's required format. A text description can show the unit but does not replace the fiscal tag.

Current integrations translate the unit this way:

| Integration | Unit handling |
| --- | --- |
| YooKassa | Maps the FFD code to its receipt `measure` value. |
| CloudPayments built-in receipt | Sends the code as item `UnitCode`. |
| CloudKassir | Sends `UnitCode` when present; otherwise uses `measureName` or its configured `MeasurementUnit`. |
| Atol | Sends the numeric `measure` for API v5; API v4 uses a string `measurement_unit` from the item label or cash-register default. |
| Stripe, PayPal, QIWI, GetCourse | Adds the readable unit to the payment description where supported; this is not a fiscal measure field. |

The effective receipt handler owns `receiptPolicy.allowItemOverrides` (default `true`): the payment provider for built-in fiscalization, or the external cash register otherwise. With built-in fiscalization and the flag off, Pay has already replaced fiscal item fields with provider defaults when the attempt was created. For an ordinary receipt handled by an external cash register with the flag off, Pay strips fiscal fields from the receipt request so the cash register uses its own defaults. Partial tranches still receive Pay's computed `paymentMode`. `markingCode` remains per item. Preserve the supplied `measure` and `measureName` when the policy allows them; do not hardcode a single unit for every item.

## Seller tax system for built-in receipts

When `params.provider.selectedKkt === 'built-in'`, read `params.provider.kktProps?.taxationSystem` in `attemptPayment`, `attemptAutoCharge`, and `refundPayment`. For refunds, this is the current setting and may differ from the original receipt. The built-in closing receipt action `createPartialPaymentFulfillmentReceipt` gets `params.kktProps.taxationSystem` directly (see `BuiltInKktReceiptParams` from `@pay/sdk/kkt`). External cash registers have their own settings.

Use `BuiltInKktProps`, `TaxationSystemValue`, and `TAXATION_SYSTEM_VALUES` from `@pay/sdk`. The Pay codes are `osn`, `usn_income`, `usn_income_outcome`, `esn`, `patent`, and `npd` (НПД, professional income tax). Preserve other keys in the action schema.

Map the selected code once per receipt to a value the target API supports. If the code is unsupported, report the configuration error before submitting the request. If it is absent, keep the provider's existing behavior for an unset system. Check both cases and a supported mapping in the outgoing receipt. Never infer the system from item VAT or substitute a different system for `npd`.

## Report a provider stage

Save `params.attemptId` and `params.provider.id` together when the payment starts. Resolve the same connection for the webhook and verify its signature and merchant before reporting a stage. A CRM deal can have many attempts.

For a verified informational event use the server SDK. Keep one stable key per event across deliveries, including all retries. Different events can have the same stage code.

```ts
import { recordAttemptProviderEvent } from '@pay/sdk'

const result = await recordAttemptProviderEvent(ctx, {
  attemptId, providerId, providerOperationId, eventKey,
  type: 'installment', code: '4', title: 'Договор подписан',
  normalizedStatus: 'signed', occurredAt,
})
if (!result.success) throw new Error(result.error)
```

Use a short public label without customer data. Omit unknown optional fields. Pass the same `providerOperationId` when confirming the actual payment with either payment method below. Keep `providerTransactionId` for the individual financial transaction. Test duplicate and out-of-order delivery, a different connection and a second application for the same attempt. Signing or a bank refusal alone must never call success or failure handlers.

## Record a full payment

After verifying a successful provider transaction, call `successAttemptPayment(ctx, attemptId, { providerTransactionId?, providerOperationId?, amount?, paidAt?, body?, name?, phone?, email?, card?, savedCardId? })`. `paidAt?: Date` is when funds actually arrived; if omitted, Pay uses the registration time. The created `Payment.paidAt` and callbacks carry that date. A full payment retains the ordinary attempt and receipt flow, even when the provider instance allows partial payments, provided the attempt has no earlier tranches. For a failed or canceled attempt use `failedAttemptPayment(ctx, { attemptId, errorData, status? })`.

## Record installments

Advertise `supportsPartialPayments: true` in `@pay/get-providers`. The account must also enable partial payments on the provider instance; that setting is copied into new attempts. For each successful transfer, call `recordAttemptPartialPayment` with the transaction's actual amount and a stable ID unique within that provider instance:

```ts
import { Money } from '@app/heap'
import { recordAttemptPartialPayment } from '@pay/sdk'

const result = await recordAttemptPartialPayment(ctx, {
  attemptId,
  providerTransactionId: webhook.transactionId,
  amount: new Money(webhook.amount, webhook.currency),
  paidAt: new Date(webhook.paidAt),
  body: webhook,
  receiptItems: webhook.items,
})
if (!result.success) throw new Error(result.error ?? 'Could not record payment')
```

Omit `paidAt` if the provider has no reliable receipt timestamp. An identical webhook returns `duplicate: true` and the existing `paymentId` without another payment, callback, or receipt; it does not revise `paidAt`. A conflicting ID or overpayment fails. The first payment below the full amount starts the partial flow (`PartiallyPaid`); reaching the exact total changes the attempt to `Succeeded`. A single payment of the full amount follows the ordinary flow.

For an actual installment flow, pass `receiptItems` for **this transfer**, including unit fields where available. Their `quantity * price` total must equal this transfer's `amount`; Pay does not divide the original attempt items automatically. `result.receiptPaymentMode` is `partial_prepayment` until the final tranche, then `full_prepayment`. With item overrides enabled, an explicit item `paymentMode` takes precedence; otherwise use the computed mode. A receipt failure does not undo a registered payment. The caller of `runAttemptPayment` may receive `paymentReceivedCallbackRoute` for each tranche and a success callback on full settlement; the provider should not invoke these callbacks itself.

## Closing receipt

In `automatic` mode with built-in fiscalization, issue the final tranche receipt first, then call `confirmPartialPaymentReceipt(ctx, { attemptId, paymentId })`. This queues the separate closing receipt and preserves receipt order. The provider must expose `actions.createPartialPaymentFulfillmentReceipt` to issue that receipt. External cash registers start their automatic closing receipt only after successful receipt records for every tranche. In `manual` mode, authorized account or plugin code calls `createPartialPaymentFulfillmentReceipt` after delivering the whole product or service; it is described in [payments.md](payments.md#closing-receipt-after-fulfillment).

The closing receipt uses the original attempt items, `paymentMode: 'full_pay'`, and prepaid amount equal to the attempt total. It creates no new `Payment`. `receiptLogId` from either scheduling method identifies a queued receipt, not proof that the receipt succeeded. For an external cash register, keep `receiptLogId` and `receiptIdempotencyKey` for each partial-flow receipt and pass the log ID to `updateReceiptLog`; ordinary one-time receipts keep their earlier contract.

For recording an already completed refund and its hook, see [payment-refunds.md](payment-refunds.md). `markPaymentRefunded` supports only an attempt with one payment; multi-tranche partial refunds are not implemented.
