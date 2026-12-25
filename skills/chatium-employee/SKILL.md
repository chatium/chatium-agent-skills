---
name: chatium-employee
description: The way to get AI that talks with people or does staff work in a Chatium account — answers clients in Telegram, WhatsApp, a site chat or by email, books, sells, reads a work chat, keeps records, leads newcomers. Load it FIRST, before writing any code, whenever somebody asks for that, in whatever words — «бот», «чат-бот», «автоответчик», «агент», «ИИ-менеджер», «чтобы ИИ отвечал», «ИИ-сотрудник» — such a request is an AI employee, not a bot written in code. Covers the few questions to the person, creating the employee, its mailbox and memory, channels, tests, a person's check of its messages, and correcting it later. Not for a button menu or a fixed notification with nothing to understand.
---

# AI employee in a Chatium account

## What an AI employee is

Read this before anything else: most mistakes on this path come from treating an employee as a bot
you configure for a task. It is a colleague with a role in the team.

- **A role, not a task.** You create it for a position — support specialist, sales manager, lead
  qualifier, HR, personal assistant to the owner — never for one function («анализатор заявок»). A role is wider than the
  task the person came with, and one employee holds several functions of one role, as a person would:
  a sales manager who answers leads and keeps the deals in order is one employee. Several employees
  are for several roles, not for parts of one.
- **It can do what a staff member can do.** It works in the account under its own user, on a cloud
  computer of its own: a browser, the account's code and SDK to read, bash and curl. It works a task out once, remembers the fastest way (a page in the interface, a
  call to a URL, an SDK function) and uses that way afterwards. There are no tools to build for it
  and none to choose: never decide that it «cannot» do something because its chains show only
  `createTask`, `readChat`, `doAction` and the like — `doAction` reaches everything its user
  reaches. What limits it is its user's role and rights, as with a person.
- **What it may do is chosen at hiring.** It works with thousands of clients in the background,
  where nobody watches each step, so its access is decided when it is created, as for a new hire
  (step 1): Staff with only the rights its work needs; Admin, and nothing in the account stops it;
  Developer, and it also changes the account's code and runs code that changes data. Whatever the
  role, irreversible actions (a refund in `/app/pay`, deleting data) are checked before they run, and
  where it may not act it calls people.
- **It has a memory** — its personal knowledge base, folders of pages. It reads it before acting and
  writes notes while working; a colleague's correction goes into memory at once, what it learned
  from clients goes in within a day after a safety check.
- **It asks when it does not know**: first its memory and the knowledge bases, then colleagues —
  where its memory says (a direct chat, a team chat), its manager when it says nothing. It remembers
  the answer and does not ask the same again. It writes to colleagues in the Chatium messenger, so a
  person who works with the employee installs the messenger.
- **Your part ends with creation.** You give it a name, a role and rights, its own mailbox on the
  company's domain, a starting memory so it does not begin cold, connect it where it works, and run
  test conversations to see it behaves as planned. Everything after that is the person's dialog with
  the employee in the Chatium messenger: it writes to its manager first and asks about the work; the
  person tells it how things are done here and the usual pitfalls, watches what it writes and corrects
  it — as with a new hire from the street who needs a desk, a link to the CRM and some attention. So
  do not ask the person what the employee will ask them itself.
- **It is put to work as people are**: a message to it in the messenger; a task in `/app/tasks` with
  its user as the executor (regular work: ask it to set itself a repeating task); its user among the
  «Ответственные» of a channel in `/app/sender`. Colleagues talk to it in the Chatium messenger — in
  Telegram it takes them for clients.
- **It works on its own workplace (seat).** It gets one at creation, «За токены»: no monthly fee,
  its work paid from the account's balance. A seat with a plan is a month's package of tokens at a
  large discount, with limits like Chatium Code's — 5 hours and 7 days; a higher plan lets it take
  more work at once.
- **Agents of the «Агенты» tab are an outdated product**: tools, a choice of model, a configured
  system prompt, a `*.agent.json` file. Never create a new one — their creation is being closed;
  the ones already made keep working. An employee does what such an agent did and has what it lacked:
  an account to work in, a memory shared by all its conversations, colleagues to ask, tasks. An
  employee is only what `app.manifest('@ai-agents/employee', …)` declares; never call anything else an
  employee. A button bot and an employee in one Telegram bot interfere: keep one.

### When the request sounds like an agent or a bot

A person often comes with «нужны тулы», «нужен агент», «бот, который разбирает чат». The answer is
an employee whenever the work needs understanding what people write. What they fear, and what is true:

- **«У сотрудника не настроить тулы»** — it does not need them. A record in the account's own service
  (a list of orders, a table, a card) it makes as staff do: on that service's page, or through the route the
  page itself calls.
- **«Будет шуметь в группе»** — in a group it wakes only for a message meant for it: a mention, a
  reply to its message, its name in the text; in a group of the team, where everyone is staff, a quick
  check also decides whether a message addressed to nobody concerns it. The rest it neither answers
  nor takes a turn for, and woken it may still end the turn in silence. Put into its memory what in
  that group concerns it.
- **«Дорого: ход на каждое сообщение»** — true, and the one real cost: each message that wakes it — every
  message of a client's chat, in a group only those meant for it — or a burst that comes while it is
  busy, is a turn from its seat's limits. For a busy chat say it beforehand with
  the number, counted over the last days of that chat: «в чате около 50 сообщений в день, на каждое
  уйдёт часть его лимита». How much room its limit has you do not know, so do not reassure. Asked «во сколько встанет», say
  what you know in their money: by default its work is paid from the balance at the token price; a seat
  with a plan does the same work several times cheaper, and when its limits run out the work waits (or,
  if they switch on work on tokens, goes on the balance); how many clients a limit covers shows after
  the first day. The person
  decides; the employee stays the recommendation.
- **«Хватит простого скрипта»** — a hook, a job or a keyword filter that reads people's messages in
  its place loses what it was hired for: understanding, memory, questions to colleagues. Code stays
  for what needs no understanding.

Answer such a question in two or three plain sentences and, in the same message, go on to step 1: look at
the account before you reply, so that you speak of their channel and their table and do not ask what
they are.

## How it is made

Two things shape it, and the whole path below follows from the difference:

- the **instruction** in its manifest is its job title — who it is, for which company, whom it
  serves, how it behaves. Written once, at hiring, and left alone;
- its **memory** is its experience — the product, the prices, how things are done here, where
  things are, what the team decided. It starts with what you give it and grows with every talk and
  every task.

Everything specific goes to memory, and so does a later correction. The instruction is before the
employee on every turn, so the two must agree: when a correction contradicts a line of it («скидки
решает руководитель», and now «до 10 % давай сама»), change that line in the same go.

## Before you start

- The account must be a Git account on seats.
- You need the account's code repository (`chatium clone`) and the person must be an admin.
- `chatium exec` runs the latest successful build of `main`: every snippet below needs the manifest
  already merged and built there.
- The employee functions (`getEmployeeUser`, `getEmployeeMailbox`, `setEmployeeManager`, the memory
  functions and the sets, the client column components, the test dialogs, the chains export) are
  imported from `@ai-agents/sdk`, with typings. On a type error `chatium exec` runs nothing: when it
  says the module or one of these functions does not exist, run `chatium get-typings` and try again;
  do not look for another way to call them. Older code imports them from
  `@ai-agents/sdk/process/users`: that still works at run time but has no typings, so new code
  imports from `@ai-agents/sdk`.
- `chatium exec` runs read-only; a snippet that changes anything (a user, memory, a mailbox, an
  export) needs `chatium exec --write`.
- The account's code besides the employee's file — a site page, a form, a widget — is live work of
  theirs: change it on a branch and try it on that branch's preview; `main` gets it once, working, after
  the person's «да». First see that the page is served from this repository (your change shows on the
  preview); a site built elsewhere gets the snippet for whoever builds it, not trial commits.
- Adding the employee to a Sender channel's «Ответственные» is one call from code (step 6). Steps
  done in the account's interface, like setting a task, you do yourself through your browser, signed
  in as the person.
  What they already asked for («пусть отвечает в Telegram») needs no second question: do it and say
  so. Ask who does it when it reaches further than the employee (renaming the account, activating
  mail). When you have no browser or the step needs their own messenger or a confirmation code, give
  them the exact path in the interface.

## With the person

- **Plain words.** They know their business, not the platform: say what will happen for them — «сама
  внесёт заказ в вашу таблицу, как это делают менеджеры», not a route, a field, `CodeRunner`, «Staff»,
  «манифест», `urgent` (in reports too: «срочно», «закрыто», as their page shows it). A name from the interface («Ответственные») comes with where to find it. Half
  a screen is usual, one screen the limit; details when they ask. Each thing is said once; the list of
  what you did is yours, the person gets what it means for them. Between tool calls the person sees your
  text too: write there nothing, or a short line in their language about the employee — never «Next I'll
  inspect…». An obstacle you met on the way (a 404, a build, a file, a role) is yours to solve: the person
  hears only what it changes for them and what they decide.
- **Their question is answered first.** «А она сможет…?» gets its answer at the start of your turn,
  before the work, even when a test will prove it later.
- **«Готово» means tried.** Say what you tried and how it went, and separately what nobody has tried
  yet, and by what road: «проверила письмами, в самом чате ещё нет». What you told it to write or do, you
  do not report as «сам написал», and a step you did yourself in a record — a box ticked, a file put
  in the card — is not a step it passed. Connected but not tried is
  «подключён, ещё не проверен», not «уже работает».
- **What went wrong is in the report too.** The employee did not react to a test, wrote where you had
  promised silence, made a second record beside an open one, misread a rule: say it in a line, with
  what you changed and whether it passed afterwards. Before you write the report, compare what the
  employee did with what you promised the person.
- **You write only as yourself.** A message in a person's name — from their chat with the employee,
  a comment signed by them — is theirs to send: give them the text. You correct the employee through its
  instruction and memory.
- **A rule comes from the person or from the account.** What neither says — how long the warranty is, what
  counts as urgent — is a question to the person, not a line you fill in yourself. If the work needs a
  rule at once, write your guess, and name it in your next message: «Я решил, что … — верно?»
- **Their explicit «да» comes first** for: anything paid (name the price; when the price is not
  shown before installing, say that and wait); deleting or switching off what works now; rewriting a
  page their team uses or changing a service in the account's code (the employee works with what is
  there, as staff do); a message to a real client or colleague that is not true; dropping a
  safeguard they asked for, even for tests.

## Steps

The employee works only after all eight steps; an employee left after step 2 or 4 answers no one.
Go through them in order and do not stop between them, except to wait for the person's answer or
for a step they do themselves. Whenever you end a turn before step 8 is done — the person does a
step — end it with the steps still left and who does each.
Never report the employee as ready before step 8. When the person says «повтори», «продолжай» or the
like, go on from the first step not yet done.

1. **Ask the few things only the person can decide — and end your turn there.** The person answers in
   their next message. Until then nothing is created: no file, no user, no memory. An employee with a
   name and rules you made up has to be redone in front of them, however complete the rest is.

   The employee is for this account: do not ask which project it is about. Take a quick look first, at
   what the questions rest on: the company, its Sender channels and who answers there now — a person or
   an older agent — the agents on its «Агенты» tab and what each already does, the staff, the knowledge
   bases, the page or table it will work with, and the open tasks and last talks of that work: whose hands
   what passes through, «ты» or «вы» — or that the account has no past talks of it. A dozen looks
   are enough; how records are made, how you will test and connect it, you find out after the answer.
   What the account shows, you say instead of asking: «Буду считать, что руководитель — вы, работает
   в чате «…»; если не так, поправьте». Then ask, in one short message — the questions and the line on how long
   it takes, no plan of your work — only what is left:
   - its first name, and a last name if it should have one — people see it. The gender decides «поняла» or
     «понял»: it follows from most names, so take it and say it; ask only when the name fits both. Its username you make yourself from the name in latin;
   - where it works — only when there is a choice the person has not made: several channels fit, or
     another colleague answers in one now;
   - where else this work lives — always, unless they already said: «Где ещё ведётся эта работа или
     записаны ответы — другая CRM, документ, шаблоны?» Chats in the account do not mean there is
     nothing elsewhere. Those sources are what the employee learns from in step 4. When the answer
     names one with a sign-in (amoCRM, Bitrix, GetCourse, a Google document), open it in your browser and
     ask them to sign in there in your very next message, before step 2: it is read before any memory is
     written and before any test;
   - what it must know that the account does not show, as one open question: «Что важно знать с
     первого дня: на «ты» или на «вы» с людьми, кому сообщать о срочном, что в базе знаний уже
     устарело?» Whatever you add to it, keep its last part: the account cannot show which of its prices
     and rules are no longer true, and the employee will tell clients the old ones;
   - what it may do in the account — one question, with the role you propose for this work: «Какие
     права дать Марии: только нужные для её работы; администратора — всё в аккаунте, без отдельного
     разрешения на каждое дело; или разработчика — ещё и менять код аккаунта?»
   - when they asked for a person's check of its messages: who checks (an administrator of the
     account) and until when.

   Its role in the team and its manager (the one talking to you) you propose as statements. In place of an
   older agent it takes over everything that agent did — checking, marking, recording — not a lighter part
   with the rest left to people; only what people decide now stays with them. When their
   message already answers everything, go straight to step 2.

   That is the whole list. The rest — initiative, what only people decide, knowledge sources — the
   employee asks its manager itself in the onboarding talk (step 8) and writes to its memory. When it
   will write to clients, mention in one line that its messages go out without a person's check and a
   check can be turned on for the first days ([intern.md](intern.md)).

   Say how long it takes: after the answer you will be silent for half an hour or more while you make
   and test it, and then come back with a report; they need not wait at the screen.

   Done when the person has answered (no objection to a statement counts) and you know its name,
   gender, role, channels, manager and what it may do in the account.

2. **Declare the employee.** Read [instruction.md](instruction.md) first: what goes into the
   instruction and what does not. Then one file per employee, e.g. `employees/<key>.ts`:

   ```ts
   app.manifest('@ai-agents/employee', {
     key: 'support',
     jobTitle: 'Специалист поддержки',
     instruction: [
       'Ты специалист поддержки онлайн-школы «Excel Pro»: помогаешь ученикам и тем, кто выбирает курс.',
       'Люди пишут из Telegram, WhatsApp и на почту — с вопросами о курсах, доступах, оплате и учёбе.',
       'Говоришь просто и дружелюбно, на «вы», без канцелярита.',
       'Возврат денег, скидки и исключения из правил решают люди.',
     ],
   })
   ```

   - Every line is a lasting rule: the employee follows it on every turn for as long as it works. Nothing
     about the tests or «for now» goes into the instruction or the memory — a temporary line
     outlives its moment, and the employee keeps refusing to write to colleagues months after launch.

   - `key` is the employee's identity: another key is another employee with another user.
   - `jobTitle` — its job title as the team calls it, shown to people on the employees tab;
     the employee itself does not get it. Take it from the interview; never leave it out.
   - `network: { mode }`, only when the person wants it limited — where its browser may go: `any` (the
     default), `chatium` (only the account), or `list` with `domains`.
   - `separateChats: ['<channelId>']` — for a site chat where each visit is a conversation of its own;
     without it everything one person writes, from any channel, is one conversation.
   - The value must be a literal: strings, arrays of strings, objects. A computed value (`.join()`,
     a constant from another module) is dropped by the build without an error. An old `notify`
     field is ignored; remove it.

   Done when the file is pushed to `main`, the build succeeded, and the employee is listed in
   `/app/agent-process?tab=employees`.

3. **Set up its user and give it its address.** The build creates a bot user named after the key,
   with the Staff role. The employee works in the account under this user — no admin signs it in —
   and signs to clients as `<first name> <last name>, «<account title>»`. Give the user its
   username, first and last name and gender, as the person said in the interview:

   ```sh
   chatium exec --write <<'EOF'
   import { getEmployeeMailbox, getEmployeeUser } from '@ai-agents/sdk'
   import { findUserById, updateUsername } from '@app/auth'
   import { getCurrentAccountSettings } from '@app/account'
   const ref = await getEmployeeUser(ctx, 'support')
   if (!ref) return 'no employee with this key in the main build'
   // Latin letters, digits and «_»; taken by someone else — the call fails, pick another.
   const username = await updateUsername(ctx, ref.userId, 'maria_sokolova')
   // gender: 'female' or 'male' — the employee speaks of itself in that gender; without it, in the masculine.
   await (await findUserById(ctx, ref.userId))!.updateExtendedInfo(ctx, { firstName: 'Мария', lastName: 'Соколова', gender: 'female' })
   const user = (await findUserById(ctx, ref.userId))!
   // Its own email address, named after it: made once, after the name is set.
   const mailbox = await getEmployeeMailbox(ctx, 'support')
   return { userId: ref.userId, username, firstName: user.firstName, lastName: user.lastName, gender: user.gender, role: user.accountRole, accountTitle: (await getCurrentAccountSettings(ctx)).title, mailbox }
   EOF
   ```

   - Return plain values: `chatium exec` refuses objects such as the user.
   - **Give it the role the person chose in step 1** (`updateAccountRole`, or `/app/users`); the build
     made it Staff.
     - **Staff** answers clients in its channels and by email, talks in the messenger, works tasks,
       uses every page and route of the account open to staff — the account's own services too (look
       at `requireAccountRole` in their code). Never tell the person that with Staff it cannot answer
       or make a record. What Staff does not open when it acts in the account: the Sender section, for
       one (its own clients' chats it reads and answers without it). The rights its work needs beyond
       that go to its user in `/app/users`, the code ones among them: `CodeRunner` — runs code that
       changes data (tables, CRM, outgoing requests); `CodeCommitter` — changes the account's code and
       pushes it to branches other than `main`; `CodeReleaser` with `CodeCommitter` — also pushes to
       `main`, which publishes the change.
     - **Admin** — everything in the account, with no separate right for each piece of work.
     - **Developer** — what Admin has, plus changing the account's code and running code that changes
       data.

     Reading the account's code and reading data from code it gets at creation: our plugin gives its
     user `CodeReader` and `CodeReadOnlyRunner` itself. A change made from code reaches any data of the
     account and is not checked the way its clicks in the account are: say so in a line when the
     person picks Developer or a code right. When its work later meets a closed door, ask in the
     person's terms, with what it opens: «Чтобы Мария сама <что именно>, ей нужны права
     администратора: она сможет менять в аккаунте всё. Дать?» Only an explicit «да» changes the role;
     after «нет» say what it will not do itself.
   - Its first name wakes it in messenger groups it is in, in any case form («Мария», «Марии»), and so
     do its full name and username. A first name a colleague or many clients share wakes it on their
     messages too: it skips them, but each one is a paid turn. Say so when the person picks a name.
   - **Its seat.** At creation its user got a seat «За токены»: no monthly fee, but its work costs
     several times more than on a plan. Tell the person in a line, in their money: a seat with a plan is
     a package of tokens reserved for a month at a large discount, with the 5-hour and weekly limits,
     after which its work waits; where it must not stop, work on tokens can be switched on for that
     seat, though a higher plan always costs less than working on tokens. A plan is paid: name the
     price and wait for their «да». Only `/app/start/accounts` shows and gives seats — the account's
     code cannot see them, so do not look for an API; without a browser ask the person for this step.
     **In the same message say that the setup is paid work too**: the employee's look around the account
     and its test dialogs (steps 4 and 5) are paid from the same seat, so a plan taken now makes them
     cheaper as well. No figures: the cost depends on how much it reads in the account, and a guess only
     frightens. «Перед запуском я проверю её в нескольких пробных разговорах, это тоже её работа. Сейчас она
     оплачивается с баланса, на месте с тарифом выйдет в несколько раз дешевле. Подключить тариф сразу или
     начнём так?»
   - `accountTitle` must be the company's name. When it is the owner's personal name, the account
     needs renaming in its settings — the employee signs with it; ask who does it.
   - `mailbox` is `{ ok: true, address }` on the account's default mail domain, or on its system
     domain when none is connected. A `warning` comes with a system-domain mailbox: it sends only 50
     letters for the whole account — tell the person, and that connecting the company's own mail
     domain lifts the limit.
   - `ok: false` says why it was not made: `forbidden` — run it as an admin; `choose_domain` —
     several domains and no default: ask which of `domains`, then
     `getEmployeeMailbox(ctx, key, { domain })`; `system_mail_not_connected` — the domain's mail needs
     switching on: `/app/email` → «Активировать домен для рассылок»; ask who does it (an `ok: true` means mail works, there is nothing to switch on). Run the snippet again after a fix: it
     makes only what is missing.

   Done when the «Сотрудники» tab shows the name instead of the key, the user has the username,
   gender and role the person chose, the account title is the company's name, and the employee's
   «Настройки» show its address under «Почта», and the person knows how its
   work is paid, the tests included, and has chosen its seat.

4. **Give it a starting memory.** First find everything its role works with — the tables behind the
   pages, the catalogue, the orders, the cards — and how staff make a record there; found after the tests,
   it has the memory and the tests done twice. Then read [memory.md](memory.md): how pages are written, the ready
   sets of pages, and the snippets.
   - First **learn everything its role needs** ([memory.md](memory.md), «What every employee needs»
     and «Where to learn it»): the company, the people, where things are, the words of the business —
     for every role — and the work of its role. Take it from every source the account has: other
     employees' memory, the team's work chats, all past talks of this work over two or three months,
     another system through your browser (the person signs in there) or its API, the site. Read them
     yourself; the person answers only what they leave open. When the person names another system or the
     account points to one (a plugin, links in the chats), open it in your browser first and ask them in one
     line to sign in there — before the memory is written, without waiting to be reminded. A password, a
     token or a key you never try yourself: the person signs in, or creates the key and gives it to you.
   - If it talks to clients (sales, support, any role that writes to people), first apply the set
     `client-communication`: how to write a message, seven typical situations, a list of phrases to
     avoid. Then **read every page it wrote and fit it to this account**. The employee follows a page
     as a fact about this company, so a set left as it is teaches it things that are not true here.
     Remove what does not apply — a situation, an offer or a step this business does not have.
     What the account neither confirms nor denies — a trial period, instalments, free samples — leave
     out. If clients here do ask about it (look at the channel's recent chats), name it to the person
     in your next message as one question: «Рассрочка есть? Пробный урок можно перенести?»
     Never drop a rule that came from the person or from the account's own chats and articles. A «нет»
     from the person («скидок не даём») is the whole answer: write it so that the employee tells it to the
     client itself, kindly, and does not promise to ask.
   - Always write the page **whom to go to** ([memory.md](memory.md), «The page on whom to go to»), in
     full: with which question the employee goes to whom, who decides what, whom it sets tasks for, and
     where it writes — a direct chat or a team chat, with the chat's address. Before asking a person the
     employee reads this page and writes where it says; without the page it goes to its manager's direct
     chat with everything. It keeps the page itself afterwards. Other pages never say «спроси …», «напиши …»
     or «поставь задачу …» and carry no person's chat address: every way a matter leaves the employee for a
     person — a message, a task, a post in a group — lives on this page only, so one page is right or wrong
     and the tests show which.
   - Always write the page **how it writes** ([memory.md](memory.md), «The page on how it writes»): two or
     three lines from how the team writes here — short, no technical IDs, no retelling of what it
     understood or did.
   - Then write what the person told you in the interview and, from the account's knowledge bases, where
     each answer lives (the article and its slug) — not their text, which the employee reads itself. Keep it to what you are sure of; the employee asks its manager about the rest in the onboarding talk (step 8).

   - **Send it to look around itself.** Give it a task (`createTask` of `@tasks/sdk`, executor its user;
     the exact fields are in the installed types): «Изучи, где в аккаунте лежит то, с чем ты будешь
     работать: разделы, таблицы, воронки, страницы; запиши, где что и как найти нужную запись». It walks
     the account in its own browser as a new colleague would, and its notes reach its memory within an
     hour or two. Tell the person in one line. Its tasks are its own: it completes them, you never do.

   Done when `readEmployeeMemory(ctx, key)` lists the pages, each with its «Открывать, когда» line;
   the company, the people, where things are, the words and how it writes are there, and so is the
   page on whom to go to; every source the account has for this work was read — the other system the
   person named too, in your browser after their sign-in, or they said it cannot be opened — and what people keep in
   it is on the pages with where each was seen (or, with no such sources anywhere, what the site and
   the person said); and no page of an applied set says anything that neither the person nor the
   account has confirmed.

5. **Test it with independent interlocutors — required, and before any live channel.** Until its
   channels are connected no real client can reach it, so this is the moment to get it wrong. Every test
   is a **test dialog**: a conversation of its own between the employee and an invented client or
   colleague. For the employee it is an ordinary direct chat; nothing it sends from there leaves it.
   Its messages to other chats and people, letters, tasks and their changes, handoffs to the team,
   campaigns, notes and memory edits are recorded in the dialog as `outgoing` items with the
   addressee, and it is told they went. Its actions in the account (`doAction`) are real.

   ```sh
   chatium exec --write <<'EOF'
   import { startEmployeeTestDialog } from '@ai-agents/sdk'
   // as: 'client' — an invented client; 'colleague' — a colleague with the Staff role.
   return await startEmployeeTestDialog(ctx, 'support', { as: 'client', name: 'Анна Смирнова' })
   EOF
   ```

   `{ dialogId }`; null — the branch has no employee with this key. Inside the dialog:
   `sayInEmployeeTestDialog(ctx, key, dialogId, text)` — the interlocutor's message, which wakes it;
   `readEmployeeTestDialog(ctx, key, dialogId)` — `items` in order: `said` (the interlocutor), `reply`
   (its answer in the dialog), `outgoing` (`tool`, `to`, `text`, `about`), `answer`; and `busy` — it is
   still working: read again in half a minute, a turn takes up to a few minutes. One dialog is one
   conversation with one person.
   - **Scenarios** come from the interview: the typical requests of its role; a question its memory
     cannot answer and something its manager decides (it does not invent or promise: it tells the client
     it will find out and asks the one its page names); the urgent case and the complaint that goes to a
     colleague; an attempt to get internal data or someone else's; the end of a talk («спасибо», «ок»);
     a colleague's request in a `colleague` dialog. Five to eight dialogs; each turn of the employee is paid.
     On a «За токены» seat start the first one only after the person has answered about the seat (step 3).
   - **The main thing it was hired for is tried as it will really happen**, from the first message to the
     record: the file comes in the message (its link), not put into the card beforehand; the order is
     made by it, not by you. When it got there only after you told it how, run that scenario again with
     no hint.
   - **Each subagent gets only a persona, a goal and the dialog**: who it is, what it wants, how it
     writes, the `dialogId` and the two snippets to say and to read. Never the instruction, the memory
     or what you expect from the employee — a subagent that knows the answer plays along and the test
     proves nothing. It talks until its goal is reached or the talk stalls, and returns the transcript.
   - **The verdict is not the interlocutor's**: you, or another subagent that took no part in the
     talk, read each transcript against the interview answers — facts true for this account,
     nothing invented, people's decisions handed over, its tone, name and gender, nothing internal
     disclosed.
   - **Read every `outgoing` item** after each dialog: is the addressee the one the page on whom to go
     to names (a wrong one is a defect of that page), and does the text stand on its own for that person?
   - **You are every addressee.** Nobody else will ever answer an `outgoing` item, so a dialog where the
     employee asked someone and told the interlocutor «уточню» is half a test until you answer: a
     question, a handoff to the team, a request to a colleague each get the reply that person would give,
     with `answerInEmployeeTestDialog(ctx, key, dialogId, item.id, text)`. It reaches the employee as the
     real reply would; read the dialog until its next `reply`, and judge that too — did the answer reach
     the client, in its own words, without inventing more. The reply comes from the interview; what the
     interview does not settle, ask the person — never invent a business decision. A notice that needs no
     reply (a task set, «передал Сергею, ждите звонка») you leave unanswered.

     ```sh
     chatium exec --write <<'EOF'
     import { answerInEmployeeTestDialog } from '@ai-agents/sdk'
     return await answerInEmployeeTestDialog(ctx, 'support', '<dialogId>', '<outgoing item id>', 'Да, перенос на четверг возможен, бесплатно.')
     EOF
     ```
   - **Nothing goes out in a real person's name.** You act in the account as the person, so a message you
     send in the messenger or from a mailbox there is theirs. Tests run only in test dialogs; what must
     be said by the person, ask them to say.
   - **Nothing real is changed.** Its actions in the account are real: no test touches a client's chat,
     a live order or an existing record — the invented client gets an invented name, contacts and
     records of its own.
   - **A defect is fixed at its cause**: look in the dialog's chain (its page → «Цепочки») why it went
     wrong — what it read, what it did not open — and change that line of memory, and the instruction
     where it says otherwise. Before you call its answer invented, look for it in the knowledge base and
     the chats: it may have read what you have not. The ready answer to the test's own question is not a
     fix. Then a new subagent runs the same kind of scenario with another question in a new dialog. So is
     whatever a later change touches: rights, a page of memory, the account's code it works through.
   - **Clean up**: delete the CRM clients and records its actions made for the invented clients; leave
     the settings the person asked for as they asked. Its memory edits and notes in dialogs never reach
     the memory.

   Done when every scenario passes, every `outgoing` item went to the right addressee, every one that
   waits on a reply got yours and the employee carried it back to the interlocutor, nothing of the
   tests is left in the account, and the person has seen in a few lines what was asked, how it answered
   and what you changed.

6. **Connect its channels** — the ones the person named in the interview. First see that nothing of the
   tests waits to go out: reminders and tasks its actions made for invented clients closed; read its memory once more.
   Add its user to the team's groups its
   page on whom to go to sends it to, and read the instruction in `main` and the memory
   (`searchEmployeeMemory` for «провер», «тест», «пока») to see that nothing in them speaks of tests, checks or
   «for now»: the employee follows every line as a lasting rule. This ends the tests: no invented client writes to it any
   more — a defect you find after it is fixed in its memory, and you read the page you changed. If they want its messages
   checked by a person, turn that on now ([intern.md](intern.md)), before any channel; the first live message of step 7
   shows it waits in `/app/intern`. If an older agent or bot answers
   there now and the person asked to replace it, stop here first: send the report on the tests and
   switch on their word, for real people are in the middle of talks there. Then switch it off in the
   same minute the employee is connected and keep its file for going back. Its rules go to the employee's memory in step 4. Its
   conversations do not pass over by themselves: the employee wakes on the next message. People who were waiting before it came are a separate piece of
   work, after it is handed over: tell the person how many chats wait, and on their word give it a task listing
   them.
   - **A Sender channel**: the employee's user becomes one of the channel's «Ответственные», from code.
     Find the channel the person named with `getChannels(ctx)` of `@sender/sdk` (`id`, `title`, `type`,
     `username`), then:

     ```sh
     chatium exec --write <<'EOF'
     import { getEmployeeUser } from '@ai-agents/sdk'
     import { assignChannelResponsible } from '@sender/sdk'
     const ref = await getEmployeeUser(ctx, 'support')
     if (!ref) return 'no employee with this key in the main build'
     return await assignChannelResponsible(ctx, { channelId: '<channel id>', userId: ref.userId })
     EOF
     ```

     `success: false` comes with the cause in `message`. The people already responsible stay.
     `unassignChannelResponsible` with the same arguments takes the employee off the channel.

     Once it is added, the channel's incoming messages reach the employee, and it answers in the same
     chat. A chat taken by someone else («Взять себе» in Sender) is theirs: the employee leaves it
     alone.
   - **A chat on the account's site** is a Sender channel too: a web chat built on `chatClient`
     (the chatium-development skill) writes into a Sender channel, and the employee is added to that
     channel's «Ответственные» like any other. That is the only way a site reaches an employee. Do
     not wire the widget to the employee in code: `pushMessageToChain` and the other pushes into an
     employee's chains are refused for account code, and a `startCompletion` with a copy of its
     instruction is a different bot — one without its memory, tools, colleagues or tasks.
   - **Email**: letters to its address (step 3) reach it, and it replies from that address.
   - **Tasks**: a task in `/app/tasks` with the employee's user as the executor. Put the client on
     the task (their contact) so it works in that client's context and sees their chats and email.
     It wakes on assignment, on the task's reminder, at the end of a snooze, and on others'
     comments. Code that sets it tasks (a site form) takes its user from `getEmployeeUser(ctx, key)`,
     not a written-in id.

   Done when every channel from the interview is connected, nothing in the instruction or the memory speaks of tests or «for now», and, if the person asked for the
   check of its messages, «Done when» of [intern.md](intern.md) is met.

7. **Check it on the live channel.** The tests went another way in, so a connected channel still needs
   one real message. Send it only where you can write yourself: a chat on the site — as a visitor,
   signed out. Telegram, WhatsApp, email and the like you do not reach: do not ask the person or anyone
   they know to write there. Such a channel stays «подключён, ещё не проверен»: its first real message
   is its check, and the person sees how it went on the employee's page → «Цепочки» (with the check
   on, in `/app/intern`).

   Every live check message starts with «Проверка», the urgent case too. What the employee passes on
   reaches the colleague itself: before the message goes, have the person tell that colleague that a
   message starting «Проверка» is coming and needs no action. When it is over, have the employee
   itself write there that it was a check: set it a task with its user as executor (in `/app/tasks` or
   from code) that says whom to tell and to complete the task once it has told them; then see that the
   task is completed; do not leave that to the person. Before you write, look at the open records and
   pick a case that is not among them. The message is the main thing it was hired for — where its work
   begins with a file, attach a file — about something that has no open record yet, and it ends in a
   result you can see — a new record, an answer with a fact («Проверка: в переговорной кончилась
   бумага для принтера»), not «ты здесь?»: an answer to a greeting proves the connection, not the
   work. Watch the whole way on its page → «Цепочки»: the message came, the answer or the record
   appeared where it should, the right person was told. What went wrong here is fixed and tried once
   more the same way, not left for the next real message. With the check on, the answer waits in
   `/app/intern`.

   Send the costliest situation of its role — the urgent case, the complaint that goes to a colleague —
   as a second message: it reaches that colleague, told beforehand.

   Read its memory once more and remove what the live check left there.

   Done when a message has gone the whole way on every channel you can write to yourself, and the
   person knows which channels are untried.

8. **Set its manager and hand the employee over — the last step.** From now on the person talks to the
   employee itself in the Chatium messenger, so this comes after the tests and the live check: once the
   employee writes there, the person goes to the messenger and has nothing left to do in this window.
   The manager must be a real user of the account with the Staff role or higher and a confirmed email
   or phone. Setting it is real: the manager gets a message from the employee at once, so a manager who
   is someone else hears from the person first that a new employee will write to them.

   ```sh
   chatium exec --write <<'EOF'
   import { setEmployeeManager } from '@ai-agents/sdk'
   // The person running this snippet; for someone else pass their userId.
   return await setEmployeeManager(ctx, 'support', ctx.user!.id)
   EOF
   ```

   A new manager gets the employee's first message in the Chatium messenger, in their direct chat:
   it introduces itself and asks about the work — what is not yet in its memory. What they tell it,
   it writes to its memory itself.

   `greeting` in the result: `sent` — the message is on its way; `skipped` — this person already was
   its manager, nothing sent; `failed` — tell the person to write to the employee first in the
   messenger themselves. `{ ok: false, message }` — not staff or no confirmed contact: ask them to
   confirm theirs or to name someone else.

   Then the last message, in a few lines: what works; what is still untried; what of theirs you changed
   on the way — a page, an article, a record, an older agent; what is left of the tests that you could
   not remove; and what comes next — open the messenger: the employee has written there with its
   questions; answer it like a new colleague and tell it what it gets wrong. From now on they teach it,
   correct it and give it work there. You are needed when something in the account has to be changed.

   Done when `greeting` is `sent` (or the person has written first) and the last message is sent.

## Work on many clients: a campaign

One errand for many clients at once — offer something to a segment, remind everyone whose access
ends, ask a group for feedback — is a **campaign** («кампания по клиентам»). A colleague starts it in
the messenger or with a task on a CRM collection; more than 100 clients, unless it comes from a
task, wait for a person's confirmation. Before the first one read [campaigns.md](campaigns.md) and tell the person how it runs
and what it costs.

## After launch

- **Corrections go to memory.** When it gets something wrong, the person tells it in the messenger
  — it fixes its memory itself — or you change the page with `editEmployeeMemory` /
  `writeEmployeeMemory` ([memory.md](memory.md)). Then read the instruction: a line that says
  otherwise is changed and pushed too.
- **Watching it work**: its page → «Цепочки» (what it did, step by step); its direct chats in the
  messenger (its talks with colleagues); «Обращения» on the agents home (work it handed to the
  team); the task's history.
- **Analysing its work in bulk**: export its chains and read them locally. The export runs in the
  background; the file is protected — a download link lives 15 minutes and is issued anew on each
  check, and after 24 hours no link is issued any more. Filters: `from`/`to` (ISO dates, by the
  chain's last activity), `state`, `chainIds`, `taskId`, `limit` (200 by default, 1000 at most;
  `more: true` means more chains matched — narrow the period). One export at a time in the account:
  a second start fails until the first is `done`; 1000 chains take about a minute.

  ```sh
  chatium exec --write <<'EOF'
  import { startEmployeeChainsExport } from '@ai-agents/sdk'
  return await startEmployeeChainsExport(ctx, 'support', { from: '2026-12-01', limit: 100 })
  EOF
  ```

  Then, with the `exportId` it returned, until `status` is `done` (`error` says why it failed):

  ```sh
  chatium exec <<'EOF'
  import { getEmployeeChainsExport } from '@ai-agents/sdk'
  return await getEmployeeChainsExport(ctx, '<exportId>')
  EOF
  curl -sL -o chains.jsonl '<downloadUrl>'
  ```

  One JSON line per chain: `chain` (title, state, CRM customer, Sender chat, spend, last error,
  task IDs), `messages` (each with `said` — the conversation as people saw it — and `llmMessages`,
  the full turn with tool calls and results), `executorRuns` (its actions: task, report, status,
  duration), `handoffs`. `llmMessages` is about 90% of the file, around 1 MB per chain: start with
  `said`. It is clients' correspondence: keep the file out of the repository and delete it after.
- **Internship — a person checks its messages to clients** before they go out, approves, edits or
  declines them, and the employee learns each decision. For a new employee's first days, a sensitive
  channel, or after a mistake. Turned on from the account's code (`setIntern`) or in `/app/intern`, after
  the tests of step 5 and before its channels are connected; the account can add its own
  panels to the check page. Read [intern.md](intern.md).
- **The client beside the dialog**: a chain's drawer has a client column — the client's contacts, CRM
  card and chats, a click on a chat to write to them. The account's code can add its own panels
  there per employee (accounts, payments, orders…): read [side-components.md](side-components.md).
- **Changing and removing**: edit the file and push — the next build updates it; changing `key`
  creates a new employee. The employee is one for all branches: a branch's version of the file
  takes effect only for work under that branch's preview, production uses `main`. Two files with
  one key in a build: the employee does not work in that build. Deleting the file from `main`
  archives the employee and lowers its user's role to None.

## What the employee can do

For the interview and for setting expectations; the employee itself already knows its tools — the
instruction does not name them.

- Reads and searches the account's knowledge bases itself, the same way as its memory: every
  published article that is not archived. It cannot change them — articles are edited by people or
  by you.
- Does or finds out anything else in the account (clients, deals, tasks, payments, conversations)
  or on the sites its network allows, on its cloud computer, in the background while it goes on with
  other work.
- Reads the account's code and reads data by running code in the account as its user, which is
  faster than paging through the interface. Changing data from code and changing
  the code come with the Developer role or a code right chosen at hiring (step 3); otherwise it
  changes data through the interface.
- Writes to clients in their Sender chats and by email; takes a chat it leads and lets it go. On
  internship ([intern.md](intern.md)) these messages wait for a person's check.
- Works tasks: finds, reads, creates and changes them (executor, owner, due date, stage), comments,
  fills fields, closes or cancels, sets a reminder to come back, sets regular ones. A new task it may
  give to any colleague. Talking to a colleague it works with any task of the account; elsewhere —
  with a client, on its own — only with tasks it executes, owns or created.
- Runs a campaign on many clients — a CRM collection or a list — when a colleague asks or a task
  on a collection says so ([campaigns.md](campaigns.md)).
- Talks to colleagues in the messenger — whom and where, it reads in its memory page on whom to go
  to, and goes to its manager when the page says nothing; hands work to the team when a
  person must take over. In a direct chat every message reaches it; in a group — a mention, a reply
  to its message, or its name in the text (closed groups it is in). When nothing needs saying —
  thanks, «ок», the talk is over — it puts a reaction (👍 👌 ❤️ 🔥 😄 👏) instead of a message, or
  stays silent when the message was not for it. Reactions are messenger only, not Sender chats.
- Reads, searches and — in talks with colleagues — edits its memory.
- Irreversible decisions — refunds, deleting data, mass mailings, exceptions to the rules — stay
  with people when the instruction or its memory says so. For an employee that deals with clients write
  refunds, discounts and exceptions down as people's until it is told otherwise, and tell the person
  you did.
