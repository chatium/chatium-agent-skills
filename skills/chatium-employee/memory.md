# The employee's memory

The memory is a folder of Markdown pages the employee reads while it works. On every turn it sees
the memory as a **catalog**: each page's path, its heading and its «Открывать, когда» line — and
opens a page when that line matches its situation. A page whose line misses the situation is a page
it never opens. Everything below follows from that.

Who writes it: you through the SDK (now, at hiring); the employee itself in talks with colleagues;
and the gardener — a background job that folds the employee's notes and the team's answers into the
pages and tidies them. Expect your pages to be merged and reworded later; that is the point.

## A page

```
# Сколько стоят курсы и какие есть способы оплаты
Открывать, когда: сколько стоит курс; цена; можно ли в рассрочку; оплата частями; счёт для юрлица
- Цены — в базе знаний «Курсы школы», статья «Цены» (slug ceny): курс SQL 29 900 ₽, Python 34 900 ₽ (наблюдение, 2026-11-17).
- Рассрочка — через Т-Банк на 6 месяцев без переплаты; ссылку на оплату даёт раздел «Платежи» (команда, 2026-11-17).
- Счёт юрлицу выставляет бухгалтерия, не сотрудник: передай работу команде (команда, 2026-11-17).
```

- Path `folder/page.md`, Latin or Cyrillic, folders by subject once there are many pages; not
  `README.md` (the gardener's index).
- First line `# <the question the page answers>`, distinct from every other page's heading.
- Second line `Открывать, когда: <situations>` — every situation in which the employee must open it,
  in the words people use when they bring it (their questions, symptoms, error texts), separated by
  «; », up to 300 characters.
- One topic per page; another page refers to it by its heading instead of repeating it.
- At most 8000 characters a page, at most 160 pages. Russian.

## What goes in

How things work here, for any future task — what every employee needs and what its role adds is
below. Where it is written (a knowledge-base article, a page), keep the link; what an empty answer
means is a fact too («нет карточки — клиент ещё не покупал»).

What stays out: one client's data (names, phones, order numbers) and the course of one task — they
live in the CRM and in tasks. A fact about one case only is written as that case or left out.

Every fact carries its source and the day in brackets: `(команда, <date>)` only for what the person
told you, `(наблюдение, <date>)` for what you found yourself, with the link. The employee trusts a
«команда» line as its manager's word, so your own guess never carries that mark: ask the person, and
until they answer leave the line out or write it as «(предположение, уточнить у <имя>)». Keep links, slugs and IDs of
articles: they are how the employee finds the full text.

As much as the sources give, and only what they confirm. An employee that starts with five pages
spends its first weeks asking what the account already knew; a rich account gives dozens of pages.
Do not copy knowledge-base articles into memory: the employee reads and searches the account's
knowledge bases itself (published articles), so memory holds what is not written there and where
each answer lives. The employee asks its colleagues about the rest, and writes the answers down itself.

## What every employee needs, and what its role adds

Every employee, whatever its role:

- **the company** — what it does, for whom, its products or services with prices and conditions,
  its size, since when;
- **the people** — who is who, who decides what, whom to go to with which question (the page below);
- **where things are** — the sections, tables, pages and pipelines its work goes through, and how a
  person there finds a record («заказ — /admin/orders, поиск по телефону»);
- **the words of the business** — what «программа», «замер», «КП» mean here;
- **how it writes** — the page below.

Its role adds the work itself: for a role that talks to clients — its channels, the questions clients
bring again and again with the team's answers, what is promised and refused, what is passed to whom;
for a role inside the team (the knowledge base, records, reports) — the steps of that work, its
sources and the checks people make. What the role never meets stays out: an employee that keeps the
knowledge base needs no page on delivery windows.

## Where to learn it

Take each source the account has, the richest first, and read it yourself rather than asking the
person to retell it; the person answers only what the sources leave open.

- **Other employees' memory.** An employee already working here (the «Сотрудники» tab, the
  `app.manifest('@ai-agents/employee', …)` files) has pages on the company, the people, the words and
  how to write — read its catalog and pages with `readEmployeeMemory(ctx, '<its key>')` and take what
  holds for the new role, keeping the source `(память <имя>, <date>)`.
- **The team's work chats** — messenger groups where people discuss this work: who decides, what was
  settled, exceptions (`<account>.chatium.ru/app/chat` in your browser).
- **Past talks of this work** — in the account: the Sender chats of its channels where a person
  answered (`getChatsByChannel`, `findMessagesByChatId` of `@sender/sdk`), the letters of a mailbox, task comments
  of its pipelines. Read all of the last two or three months, not a sample: dump them to files with
  `chatium exec` and go through them in parts, with subagents when there are hundreds; each part
  gives back the rules it saw and where.
- **Another system** — a CRM (amoCRM, Bitrix24), a course platform (GetCourse), a document or sheet.
  Get it yourself:
  - in your **browser**: open the service; the person sees your browser in its panel and signs in
    there themselves — ask them in one line which service and that they sign in in your browser, never
    for their password in the chat, and never try a password yourself. Then read what a manager there sees: deal cards with their
    correspondence and notes, chats, templates, price lists. Talks from WhatsApp or Avito often live
    only there;
  - through its **API** with a key the person creates there — for bulk data the browser would page
    through for hours (notes over hundreds of deals). The account's plugins for such services reach
    contacts and deals, rarely the talks. Call it from `chatium exec` with `request` from
    `@app/request` (`{ url, headers, responseType: 'json', throwHttpErrors: false }`), the key only
    inside the snippet — never in the repository, the memory, the instruction or a message; when done,
    tell the person they may revoke it;
  - a document or sheet open by its link: `…/export?format=txt`, Sheets `…/export?format=csv`.
  «Смотри в amoCRM» in the employee's memory teaches it nothing: write down what is there.
- **The site** (read it by its address) and the knowledge bases (where each answer lives).
- **Nowhere else** — a new business, or work done by phone: the site and the person; the rules then
  come from step 1's open question.

What to take: what people do the same way in several places, with its conditions — the prices and
terms they name, what they promise and refuse, what they pass to whom (by name), how they write.
Not one client's case and not their data. Mark it `(наблюдение, <date>, <where: «переписка в
Telegram-боте за 2025–2026»>)`. When the talks contradict a knowledge-base article, the talks are
usually newer: write their version and ask the person about it in one line of your next message
(«В переписке обмен — 30 дней, в базе — 14; беру 30?»); change the article only on their «да».

## The page on how it writes

One short page, for clients and colleagues alike, taken from how the team writes here:

```
# Как я пишу клиентам и коллегам
Открывать, когда: пишу сообщение; отвечаю клиенту; пишу коллеге; письмо; отчёт
- Коротко: одно-три предложения, на «вы», по имени, как пишет Катя (наблюдение, <date>).
- Без технических ID и без пересказа того, что я понял и сделал: коллега спросит, если ему нужно больше.
```

Two or three lines, no more: the employee's long reports and lists of what it understood are what
people dislike most in it.

## The page on whom to go to

One page every employee needs from the first day. Before it asks a person anything, the employee
opens the page of its memory that says whom to go to with which question, and writes where the page
says. Without it, it writes everything to its manager's direct chat — also when the team wants
questions in a shared chat.

```
# К кому и куда обращаться с какими вопросами
Открывать, когда: нужно спросить коллег; нужна помощь или решение человека; к кому обратиться; кому писать; куда писать вопрос; не знаю ответа; баг; возврат; скидка
- Все вопросы команде — в общий чат «Команда» (chatium:<clientId>), в личные чаты не писать (команда, 2026-11-17).
- Возвраты и скидки решает Анна Петрова; баги платформы — Олег Смирнов (команда, 2026-11-17).
- Вопрос про обращение — со ссылкой на задачу (команда, 2026-11-17).
```

- Take it from what the person said and from the account: one chat for all questions or a person per
  topic; who decides refunds and exceptions, who takes bugs, who knows the product. What is not known
  the employee asks in the onboarding talk.
- A chat is written as its address — `chatium:<clientId>` for a messenger group the employee's user
  is in, `user:<userId>` for a person — so the employee can write there at once. Its user joins the
  group in step 6.
- The «Открывать, когда» line lists the moments of asking, not the topics of the answers: the
  employee opens it when it is about to write to a colleague.
- If the team has no rules yet, the page says so in one line: all questions to the manager, by name.
- The employee keeps the page afterwards: what colleagues tell it about who does what goes here.

## Ready sets of pages

General rules that are the same in every account come as sets, so you do not retype them:
`listEmployeeMemoryTemplates(ctx)` lists them with their pages. Now there is one:

- `client-communication` — «Общение с клиентами», 9 pages in `общение-с-клиентами/`: how to write a
  client a message or a letter (where the facts come from, the angle, the draft, the check, the
  format), seven situations (first contact, a request, the end of a trial period, after a call, an
  objection, silence, a client's question), and the phrases and tricks to avoid.

`applyEmployeeMemoryTemplate(ctx, key, name)` writes the pages the employee does not have yet, in one
version, and returns `written` and `skipped` (pages it already had, left as they are). It is refused
when the memory would grow past 160 pages: merge pages first.

A set is written for every business, and the employee takes each page as true for this one. After
applying, read every written page and fit it: delete what does not exist here (`deleteEmployeeMemory`
— for example a trial-period page when there is no trial), correct what differs
(`editEmployeeMemory`), and treat what you cannot confirm as step 4 of [SKILL.md](SKILL.md) says.

## Snippets

All as an admin, from the account's checkout: reading through `chatium exec`, writing through
`chatium exec --write`; `key` is the manifest key.
Every write is one new memory version; `{ ok: false, reason }` says what to fix, and nothing is
written then. Null — no employee with this key in the `main` build.

```sh
chatium exec --write <<'EOF'
import { writeEmployeeMemory } from '@ai-agents/sdk'
return await writeEmployeeMemory(ctx, 'support', [
  { path: 'оплата/цены-и-способы-оплаты.md', text: `# Сколько стоят курсы и какие есть способы оплаты
Открывать, когда: сколько стоит курс; цена; можно ли в рассрочку; оплата частями
- …` },
])
EOF
```

- `readEmployeeMemory(ctx, key)` — the catalog as the employee sees it: `{ version, pages: [{ path,
  title, when, chars }] }`; `readEmployeeMemory(ctx, key, path)` — `{ version, page: { path, text } |
  null }`.
- `searchEmployeeMemory(ctx, key, query)` — lines containing `query`, case-insensitive: `{ matches:
  [{ path, line, text }], total }`. Search before writing a fact: it may already be on a page.
- `writeEmployeeMemory(ctx, key, [{ path, text }])` — create or replace whole pages.
- `editEmployeeMemory(ctx, key, path, { old, new, all? })` — replace a piece: `old` is the exact text
  on the page, `new` the replacement (empty removes it); `old` must occur once unless `all`.
- `deleteEmployeeMemory(ctx, key, [paths])` — move what is still needed elsewhere first.
- `listEmployeeMemoryTemplates(ctx)`, `applyEmployeeMemoryTemplate(ctx, key, name)` — ready sets
  (above).

To correct a fact, find every place it is said (`searchEmployeeMemory` with a short piece of it — a
word, a name, a number), read those pages, and change each.
