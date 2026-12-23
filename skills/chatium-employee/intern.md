# Internship: a person checks what the employee writes to clients

**Internship** («стажировка») holds the employee's messages to clients for a person's check before
they go out. It runs on the plugin «Центр обучения сотрудников» (`/app/intern`, Intern): the
reviewer approves a message as it is, edits and approves it, or declines it with a reason. The client
gets only what was approved, in the reviewer's wording. The employee learns every decision and goes
on working.

The decisions are the reviewer's. You never approve or edit an item, even one that looks right and
even when you act in the account as the person: approving one of the queue can send others with it.
The only item you may decline is your own invented client's, and say so to the person.

## When to offer it

- **A new employee's first days**, before the team trusts it with clients: an internship for a few
  days, then off.
- **A sensitive channel or audience**: VIP clients, complaints, a channel where one wrong word costs
  money.
- **After a mistake or a big change**: it told a client something untrue, its memory was rebuilt, it
  took over a new kind of work. Put it back on internship for a while instead of switching it off.
- **A person learns from it too**: the reviewer sees how the employee answers and corrects it on
  live cases. This is how a manager checks that its memory is right.

Mention it in the interview (step 1) in one line. It is not needed when the person wants an employee
that answers on its own at once, or when a client cannot wait for a person — a reviewer's delay is the client's delay.

## What it covers and what it does not

- **Covered**: its messages to clients' Sender chats (Telegram, WhatsApp, MAX, a site chat…) and its
  letters (`sendEmail`). Sender decides: every message of the employee's user goes to Intern while
  that user is an intern in Sender's area.
- **Not covered**: its messages in the Chatium messenger — to colleagues, in team groups, in groups
  with clients; what it does in the account through its executor; tasks, comments, memory. Talks with
  colleagues are never checked.
- **Only employees**: ordinary agents' messages are not checked, whatever Intern says.

## How it looks to the employee

1. It writes to a client as usual. The tool answers that the message went for a check, the client
   gets it once a reviewer approves, an event comes when they decide, and not to send it again.
2. When the reviewer decides, an event comes into the chain it wrote from:
   - approved — «проверено и отправлено клиенту», with its text and, if the reviewer edited it, each
     edited field before and after;
   - declined — not sent, with its text and the reviewer's reason.

   It decides itself what to do next: rewrite and send again after a decline, tell the client, or
   nothing. Each event is a paid turn.
3. In a chat with a colleague the tool also gives it a link to the check, and it may hand it to a
   colleague who waits for that message («напиши клиенту…» — «отправила на проверку, вот ссылка»).
   With clients it never gets the link: the page is internal.
4. While a message waits, it can withdraw it with `cancelModeration` (by the `itemId` from the send's
   answer): it noticed a mistake, the client already got an answer, a decline showed that this message
   has the same flaw. The client does not get it and no event comes; if a fixed message is needed, it
   sends a new one. It withdraws only its own messages, and not once the reviewer has decided.

A reviewer's edit does not change the employee's memory by itself. When an edit is a rule («мы не
обещаем сроки», «цены только из прайса»), tell the employee in the messenger or write it to its
memory — otherwise it makes the same mistake next time.

It sends to clients only with its own tools (`sendMessageToChat`, `sendEmail`). A message its executor
types into Sender's interface (an errand «отправь письмо через Sender») also goes for a check, but the
employee learns the decision only in a separate chain «Проверка стажёров», not in the client's, and
cannot withdraw the message. Never write to its memory that letters are sent through an errand.

## Turning it on

1. **Install Intern** in the account (`/app/intern`), if it is not there. Sender finds it by itself.
2. **Make the employee an intern** in Sender's area «Отправка сообщений клиентам» — from the account's
   code, with its key `sender:customer-messaging`:

   ```sh
   chatium exec --write <<'EOF'
   // @ts-nocheck
   import { getEmployeeUser } from '@ai-agents/sdk'
   import { isIntern, setIntern } from '@intern/sdk'
   const ref = await getEmployeeUser(ctx, 'support')
   if (!ref) return 'no employee with this key in the main build'
   const key = 'sender:customer-messaging'
   await setIntern(ctx, {
     userId: ref.userId,
     key,
     until: new Date(Date.now() + 3 * 24 * 3600 * 1000), // the term the person named; omit — until removed
     // reviewer: { kind: 'users', userIds: ['<userId>'] }, // omit — the account's administrators
   })
   return { userId: ref.userId, intern: await isIntern(ctx, { userId: ref.userId, key }) }
   EOF
   ```

   Or by hand: `/app/intern` → «Стажёры» → the employee's user → that area → who checks → the term.
   A second `setIntern` replaces the whole record: pass the reviewer and the term again.
3. **Who checks**, in this order: a reviewer set for this intern in this area; otherwise the
   account's administrators. Only Admin and above open Intern and get its notifications: a Staff user
   set as reviewer gets nothing. Any administrator can decide any message.
4. **The term**: a few days is usually enough — pick a date (the presets are two weeks, a month and
   three months); without a term — until removed. When it
   ends, new messages go to clients at once; what is already waiting stays with the reviewer.
5. **Turn it on after the tests of step 5 and before the channels of step 6.** During the tests the
   conversations would wait for a person, and the tests would measure the queue; after the channels
   are connected, a real client would get an unchecked answer. Test dialogs never reach it: the first live message of step 7 must wait in `/app/intern` — if it went straight out, the check does not work. A line «согласуй ответ с руководителем» in the instruction
   is not an internship and does not replace it.

Turning it off: `removeIntern(ctx, { userId, key: 'sender:customer-messaging' })` (`chatium exec
--write`), «Стажёры» in `/app/intern`, or let the term run out.

## Things to tell the person

- **The client waits** for the reviewer: Sender sets no deadline, so a message nobody decides waits
  for ever. Reviewers get a notification for each message (a burst within two minutes comes as one
  summary); say who checks and how fast.
- **Start with little.** Before the reviewer has seen how it goes, one or two messages wait for them,
  not the whole backlog of chats. When a rule changes while messages wait, have the employee withdraw
  those it makes wrong and write anew; do not ask the reviewer to sort the old from the good.
- **5 seconds to undo**: after a decision the reviewer can undo it for 5 seconds; then the message
  goes to the client and the employee hears of it.
- **A declined message is gone**: the client gets nothing, and the employee writes again if it should.
- **Cost**: each decision wakes the employee for a turn.

## The check page: what the reviewer sees and how to add to it

Each message is a card in Intern («Сообщение клиентам», Sender's type `sender:customer-message`). Sender
draws it: the conversation with the client before the employee's answer, the answer as the client
will see it, the recipient. The reviewer edits the text (and the subject of a letter) right there.
For a Sender chat the card knows the chat (`context.chatId`); a letter carries only the recipient
address in `payload.recipients`.

The account can add its own **panels** beside the card — what the reviewer needs to judge the
answer: the client's CRM card, orders and payments, open tasks, a price list. A panel is the
account's code; Sender and our plugin need no change.

1. A component: Vue (`.vue`) or Solid (`createSolidComponent`, passed as `Component.__exportInfo`).
   It gets the props `{ payload, context, data }`.
2. An `app.function` that receives `{ itemId, type, payload, context, authorUserId }` and
   returns `{ viewComponent, data }`, or `null` to hide the panel for this message (no client, not an
   employee's message, nothing to say).
3. A manifest that ties it to Sender's type.

```ts
// intern/ClientOrders.tsx
// @shared
import { createSolidComponent, For, jsx } from '@app/solid-js'

export const ClientOrders = createSolidComponent(function (props: { data: { orders: Array<{ title: string; status: string }> } }) {
  return (
    <div style={{ display: 'flex', 'flex-direction': 'column', gap: '4px' }}>
      <For each={props.data.orders} fallback={<span>Заказов нет</span>}>
        {order => <span>{order.title} — {order.status}</span>}
      </For>
    </div>
  )
})
```

```ts
// intern/clientOrdersPanel.ts
import { ClientOrders } from './ClientOrders'

export const clientOrdersPanel = app
  .function('internClientOrdersPanel')
  .body(s => s.object({}, { additionalProperties: true }))
  .handle(async (ctx, body: any) => {
    const chatId = body.context?.chatId
    if (!chatId) return null
    const orders = await findOrdersByChat(ctx, chatId) // the account's own lookup: chat → client → orders
    return { viewComponent: ClientOrders.__exportInfo, data: { orders } }
  })
```

```ts
// intern/panels.manifest.ts
import { contextPanelsManifest } from '@intern/sdk'
import { clientOrdersPanel } from './clientOrdersPanel'

app.manifest('@intern/context-panels', contextPanelsManifest, {
  version: 'v1',
  key: 'client-orders',
  title: 'Заказы клиента',
  types: ['sender:customer-message'], // Sender's type: another plugin's key is «<slug>:<key>»; without types — every card
  panel: clientOrdersPanel,
})
```

- To show the panel only for a given employee's messages, compare `authorUserId` with the employee's
  user (`getEmployeeUser`, step 3) and return `null` for others.
- The data is gathered when a reviewer opens the card, each panel on its own: a slow one does not
  hold the others, a failed one shows «Панель не загрузилась». Fetch only what the panel shows.
- Each reviewer orders and folds the panels for themselves.
- The manifest works from `main`'s build, like everything declared with `app.manifest`.

Done when the employee's user is an intern in «Отправка сообщений клиентам», a test message to a
client waits in `/app/intern`, the reviewer the person named got its notification, and after their
decision the event reached the employee's chain.
