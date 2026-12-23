# Work on many clients: a campaign

A **campaign** is one errand the employee hands to many clients at once: offer something to a
segment, remind everyone whose access ends, ask a group for feedback. With the person call it
«кампания по клиентам». The clients are a saved CRM collection or a list of clients.

**Where it starts.** The employee runs a campaign when a colleague asks in the messenger («напиши
всем из коллекции «…»», «опроси этих клиентов») or from a task in `/app/tasks` on a collection
(«Привязать коллекцию», or «Одна задача на коллекцию» from the collection in CRM) with the employee's
user as executor. Only those two places start one; a client's message never does. A task on a
collection keeps its campaign while the task is open: newcomers to the collection get the same errand
every hour, and clients who left are counted out without a message. A task that needs nothing per
client (count, check, report) the employee may solve in the task's own chain.

**What the employee settles before it starts**, where it was asked: what to do with each client and
when that client is done; a **brief** — what we offer these clients and why, in its own words, with
what it rests on (a memory page, a knowledge-base article, a colleague's word); how many days to wait
for each client; and, when it needs facts per client, what its executor gathers about each one first.
Messages that went out cannot be recalled — a wrong brief reaches every client — so anything new is
settled with colleagues before the start; the employee does this itself when its memory lacks the
answer.

**A person confirms a big one.** A campaign of more than 100 clients outside a task waits for a
person: the employee gets a link to the page «Кампания по клиентам» and gives it to the colleague who
asked. Any user with the Staff role or higher opens it — who runs it, which clients, the errand, the
brief — and presses «Запустить кампанию» or «Не запускать». Until then nothing goes to clients; the
employee is told the decision. The link waits a week.

**How it runs** — tell the person this before the first one:

1. **Preparation, when asked for.** Executor sessions gather a short note about each client: up to
   three sessions per employee at once, 20 clients a batch, about 20 minutes a batch; a session takes
   the next batch of the same campaign in the same chat. Each batch goes out as soon as it is ready.
2. **Each client gets an errand in their own chain**: who the client is, the errand, the brief, the
   team's decisions since the start, the note. That is all the employee knows there besides its
   memory; it writes to the client and returns the client's outcome — done, refused, unreachable,
   failed. A later answer from the client corrects the outcome. These turns wait behind the account's
   live clients.
3. **Clients counted apart**: no contacts in CRM — unreachable at once; a conversation already with
   the team (an open handoff) — gets nothing; no note after preparation — listed with the reason, and
   the employee can hand them the errand again; no outcome within the days — «нет ответа к сроку».
4. **Two events in the chain it came from**: «Готов итог подготовки» with the counts, and, once every
   client has an outcome, the counts with each client's outcome. From a task the employee writes the
   summary into the task and closes it; from a chat it tells whoever asked. It can close a campaign
   early; clients without an outcome then count as «нет ответа».

**What it costs the account**: a paid turn of the employee per client, its letters, and with
preparation the executor's time: from the account's balance on a «За токены» seat, from its plan's limits on a seat with a plan. A mailbox on the system domain
sends only 50 letters for the whole account: a campaign by email needs the company's own mail domain
(step 3 of [SKILL.md](SKILL.md)).
