---
title: Как подписаться на возвраты платежей
description: Используй этот документ, если нужно обработать возврат платежа, подписаться на события payment-refunded и payment-partially-refunded, написать хук @pay/payment-refunded или вызвать markPaymentRefunded.
---

# Подписка на возвраты платежей

Для **запуска денежного возврата через Pay** нет публичного SDK или другого поддерживаемого программного способа. Если пользователь просит сделать, реализовать или автоматизировать возврат, объясни: его выполняет только человек вручную на странице платежа. Направь человека по относительной ссылке `/app/pay/payment~<paymentId>` в текущем аккаунте, подставив ID платежа (`Payment`), не попытки. Агент не должен запускать возврат через внутренние HTTP-маршруты или подтверждать его за человека.

У Admin необходимые права есть по умолчанию. Обычному сотруднику с системной ролью Staff нужно выдать роль Pay «Оператор возвратов» (`refundOperator`) либо права `payments:read` и `refunds:create` в составе другой роли. Одна ссылка доступа не даёт.

Событие `payment-refunded` отправляется, когда платеж **помечен как возвращенный**. Это не проведение реального возврата через платежного провайдера, а фиксация факта возврата в Chatium.

У внутреннего провайдера есть отдельное администраторское действие **«Вернуть на баланс»**: оно сначала выполняет полный возврат через адаптер и затем делает эту пометку с обычным хуком. Контракт адаптера и идемпотентность по `paymentId` — в [internal-balance-payments.md](internal-balance-payments.md). Не начисляй бонусы повторно в refund-хуке. «Отметить возврат вручную» и `markPaymentRefunded` по-прежнему только фиксируют уже выполненный возврат и не вызывают адаптер.

## Частичный возврат

После подтверждения с положительным остатком платёж получает `PartiallyRefunded`, а интеграции получают `@pay/payment-partially-refunded`. Полностью оплаченная попытка также получает `PartiallyRefunded`. Если покупатель внёс только часть цены, попытка сохраняет `PartiallyPaid`. В `refund` приходят `refundId`, `amount`, `currency`, накопленная сумма `refundedAmount` и остаток `remainingAmount`. Последний возврат до нуля переводит записи в `Refunded` и вызывает только `@pay/payment-refunded`. Повторное подтверждение одной операции сохраняет её дату и суммы.

```ts
import type { PaymentPartiallyRefundedHookBody } from '@pay/sdk'

app.pluginHook('@pay/payment-partially-refunded', async (ctx, event: PaymentPartiallyRefundedHookBody) => {
  const { refundId, amount, currency, refundedAmount, remainingAmount } = event.refund
  // Передайте refundId как ключ повтора в учётной системе.
  // Для текущего состояния сделки перечитайте платёж и его возвраты.
})
```

Учитывайте `Succeeded` и `PartiallyRefunded` при проверке действующей оплаты. Для зачтённой суммы используйте исходную сумму за вычетом подтверждённых возвратов. Отзывайте доступ по полному возврату.

## Когда использовать

- Закрыть или изменить доступ после возврата.
- Отправить уведомление клиенту, менеджеру или в CRM.
- Синхронизировать локальный заказ со статусом возврата.
- Записать событие в аналитику или свою таблицу.

## Как подписаться

В серверном коде зарегистрируй account hook:

```typescript
import type { PaymentRefundedHookBody } from '@pay/sdk'

app.accountHook('@pay/payment-refunded', async (ctx, params: PaymentRefundedHookBody) => {
  const { attempt, payment, refund } = params

  ctx.account.log('Payment refunded', {
    json: {
      paymentId: payment.id,
      attemptId: attempt.id,
      refundSource: refund.source,
    },
  })

  // Здесь бизнес-логика:
  // - закрыть доступ к продукту
  // - обновить заказ
  // - отправить уведомление
  // - записать customer/workspace event
})
```

Важно: адрес хука должен быть ровно `@pay/payment-refunded`.

## Payload хука

Используй экспортируемые `PaymentRefundedHookBody` и `PaymentRefundData` из `@pay/sdk`; локальную копию payload не создавай.

В `PaymentRefundedHookBody` приходят:

| Поле | Описание |
|------|----------|
| `attempt` | Сериализованная попытка оплаты, которая стала `Refunded` |
| `payment` | Сериализованный платеж, который стал `Refunded` |
| `refund.refundedAt` | Когда возврат был зафиксирован |
| `refund.source` | Источник пометки: `manual`, `provider`, `system` или свой string |
| `refund.reason` | Причина возврата, если указана |
| `refund.body` | Дополнительные данные возврата |
| `refund.byUserId` | Пользователь, который вручную отметил возврат, если известен |

## Как пометить платеж возвращенным

Если нужно именно **пометить** платеж как возвращенный, используй `markPaymentRefunded`:

```typescript
import { markPaymentRefunded } from '@pay/sdk'

const result = await markPaymentRefunded(ctx, {
  paymentId: 'payment-id',
  reason: 'Customer requested refund',
  source: 'manual',
})

if (!result.success) {
  throw new Error(result.error || 'Failed to mark payment refunded')
}

if (result.alreadyRefunded) {
  // Платеж уже был Refunded, хук повторно не отправляется
}
```

Можно передать `attemptId` вместо `paymentId`. Тогда будет найден последний не удаленный платеж попытки.

## Важные правила

- `markPaymentRefunded` не вызывает API провайдера и не переводит деньги клиенту.
- Метод поддерживает попытку с одним фактическим платежом, даже если в настройках провайдера разрешены частичные оплаты.
- Если попытка содержит несколько платежей, метод возвращает `PARTIAL_PAYMENT_REFUND_REQUIRES_SINGLE_PAYMENT`: выберите попытку с одним платежом.
- После подтверждения операции с положительным остатком приходит `@pay/payment-partially-refunded`. При нулевом остатке приходит `@pay/payment-refunded`.
- Повторная пометка уже возвращенного платежа возвращает `alreadyRefunded: true` и не вызывает хук повторно.
- Не меняй `Refunded` обратно в `Succeeded` или `Failed` при поздних callback/webhook от провайдера.
- Если хук обновляет связанные сущности, делай обработчик идемпотентным: одно и то же бизнес-действие не должно выполниться дважды.

Ручная регистрация с `source: "manual"` может закрыть остаток после частичного возврата без ID у провайдера. Передавай показанный сотруднику остаток в `amount`, чтобы Pay перепроверил сумму. Для подтверждения частичного перевода из кабинета провайдера требуется его стабильный `providerRefundId`.
