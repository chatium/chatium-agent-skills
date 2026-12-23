# The client column: components for the team

When a person opens an employee's chain (its page → «Цепочки», or the agents home), the chain drawer
shows a **client column** beside the feed: the client's name, contacts and CRM card, and their Sender
chats — a click on a chat opens it in the drawer, and the person writes to the client there
themselves. Narrow drawers show the same in a «Клиент» tab.

Below that come **components of the account**: small panels the account's own code adds to the
employee's chains — the client's accounts and payments, orders, subscriptions, anything the team
wants to see beside the dialog without leaving it. They are per employee and live in the account's
code; the agents plugin only calls them and shows what they return.

Offer it when the person says the team keeps switching to another page to look up a client while
reading the employee's conversations, or asks for «информация о клиенте рядом с диалогом».

## How it works

1. A **component** in the account's code: a Solid component (`createSolidComponent` from
   `@app/solid-js`) or a Vue single-file component (`.vue`). It gets its data through props and, if it
   needs more, calls the account's own routes.
2. An **`app.function`** of the account receives what is known about the chain's client and returns
   the component with its props — or `null` to show nothing for this client or this viewer.
3. The function is **registered on the employee once**, by its manifest `key`. Every time someone
   opens one of that employee's chains, the column calls the function with that person's `ctx` and
   renders the result.

What the function receives:

```ts
{
  version: 1,
  agent: { id, title },
  chain: { id, key, title, state },
  viewer: { userId },                               // who opened the drawer
  customer: { id, name, url } | null,               // the CRM customer of the chain
  contacts: Array<{ type, value }>,                 // the customer's contacts
  chats: Array<{ chatId, channelType, channelName, title }>,   // their Sender chats
}
```

What it returns: `null`, or `{ component, props?, title? }`:

- a Solid component — `component: MyPanel.__exportInfo` (the export info, not the component itself);
- a Vue component — `component: MyPanel`, the imported `.vue` as is;
- `title` overrides the heading set at registration for this one call.

## Example

```ts
// side/ClientPayments.tsx
// @shared
import { createSolidComponent, For, jsx } from '@app/solid-js'

export const ClientPayments = createSolidComponent(function (props: { payments: Array<{ title: string; sum: string }> }) {
  return (
    <div style={{ display: 'flex', 'flex-direction': 'column', gap: '4px', 'font-size': '12.5px' }}>
      <For each={props.payments} fallback={<span>Оплат нет</span>}>
        {item => <span>{item.title} — {item.sum}</span>}
      </For>
    </div>
  )
})
```

```ts
// side/clientPayments.ts
import { ClientPayments } from './ClientPayments'

export const clientPaymentsFn = app
  .function('clientPayments')
  .body(s => s.object({}, { additionalProperties: true }))
  .handle(async (ctx, body: any) => {
    if (!body.customer) return null
    const payments = await findPaymentsOfCustomer(ctx, body.customer.id) // the account's own lookup
    return { component: ClientPayments.__exportInfo, props: { payments } }
  })
```

Register it once, after the code is merged to `main` and built:

```sh
chatium exec --write <<'EOF'
import { addAgentChainSideComponent } from '@ai-agents/sdk'
import { clientPaymentsFn } from '/side/clientPayments' // from the account root
return await addAgentChainSideComponent(ctx, { key: 'support', title: 'Оплаты', fn: clientPaymentsFn })
EOF
```

The other functions, same module:

- `listAgentChainSideComponents(ctx, { key })` — `[{ id, title, order, fn }]` in column order;
- `moveAgentChainSideComponent(ctx, { id, before?, after? })` — before or after another component of
  the same employee; with neither, to the end;
- `deleteAgentChainSideComponent(ctx, { id })` — remove it from the column.

`addAgentChainSideComponent` adds a new entry every time it is called: check `list…` first so a
rerun does not add a copy. All of them return `null` when `main` has no employee with that key.

## Things to know

- **Only `main`.** The column calls the function from the account's `main` build: a component in a
  branch is not seen until it is merged.
- **Every viewer sees the column**: everyone who can see the chain. The function decides what this
  person may see — check `viewer.userId` (and their role) and return `null` or less data.
- **Keep it fast.** It runs every time a chain is opened; there is no timeout of its own, so a slow
  function delays its own panel (the rest of the column shows meanwhile). Fetch only what the panel
  shows.
- **A failure stays in its panel**: the panel shows «Не загрузилось» (the reason is shown to Chatium
  support only), the client block and the other components work.
- **It renders on the agents page**, in its light theme: use neutral styles, or the page's
  colour variables (`var(--ui-text)`, `var(--ui-text-muted)`, `var(--ui-border)`).
- Employees only: ordinary agents do not have account components.

Done when the panel shows in the employee's chain with a real client's data, and the person has
checked it as one of the team would see it.
