---
name: chatium-development
description: "Create and edit Chatium account and plugin code: Vue and file-based routes, domain homepages via .chatiumrc, Heap, auth, RBAC permissions and roles, files and Vault, jobs, notifications for staff and administrators, Chatium group chats and membership, and platform SDK integrations for agents, customer messaging, mailings, automations, payments, analytics, Yandex.Direct and VK Ads, media, CRM, and Google services. Excludes Chatium platform backend development."
metadata:
  # Не показывать в меню «/» Chatium Code — навык подключается сам; «/chatium-development» работает.
  chatium-menu: hidden
---

# Chatium development

Work on the requested account or plugin behavior in its existing source. Respond in the user's language. The references contain development conventions as well as platform API details; examples demonstrate mechanisms, not a required project structure.

Chatium platform support: [support@chatium.ru](mailto:support@chatium.ru).

## Scope gate: ask before inspecting

**First action after loading this skill for an ambiguous new task:** ask one concise question that identifies the project, source of the action, or recipient list. Then wait. Until the answer, do not list or read repository files, business knowledge, or live account data, and do not run `chatium exec`. You may read general platform references and explain the general mechanism. For “send one email to existing customers,” ask where the recipient list comes from; do not inspect the current branch or Sender first. For “tag new leads,” ask which lead source or project is meant. A current branch, one visible process, and generic words like “lead” are not confirmation.

Use `processes` only for a confirmed change to an existing process or a genuinely multi-stage customer journey. A standalone page, mailing, or automation uses the relevant development references without creating a process. Once the user identifies the target, inspect only the relevant source and data.

Before working in a workspace or isolated module, read its `.CHATIUM-LLM.md` if present. When changing architecture, key functionality, or substantial project decisions, create or update that file, integrating information into its existing sections. Do not create a document per component or require documentation changes for a question-only response.

## Publishing reusable solutions in the catalog

When the user wants to publish/share a plugin, ZIP template or skill package for other
Chatium accounts, use [chatium-creators](../chatium-creators/SKILL.md). This includes
ambiguous wording such as «выложить в стор/магазин», «разместить в каталоге»,
«тиражировать решение», «опубликовать скилл» and updates to a creator profile/card.
Distinguish catalog distribution from launching the account's own website when intent
is unclear. The creator skill covers registration, explicit account/user binding,
packaging, account-only SDK operations and publication requests. Ordinary development
continues here; installing someone else's plugin uses the installation reference below.

When adding agent skills to a plugin or diagnosing why an installed plugin's skill
is missing, use the [plugin skill contract](../chatium-creators/references/skills.md#скиллы-внутри-плагина).
It covers `.skills`, names shared across plugins and account verification independently
of creator cabinet setup.

When installing a skill from a received ZIP template, follow
[template skill installation](../chatium-creators/references/templates.md#установить-скилл-из-шаблона).

For paid plugin access, Store user limits, purchased options and consumable quotas,
read [Store SDK inside the plugin](../chatium-creators/references/plugin-commerce-sdk.md).
For tariff setup, use [the creator cabinet guide](../chatium-creators/references/commerce.md).

## Notifications for staff and administrators

For **receiving staff notifications in code**, read [Notification handlers](notification-handlers.md): typed static manifests declare app.function destinations; the current staff user explicitly selects them via UI/SDK. It is not a separate producer API or a replacement for `sendNotification`.

When asked to add notifications or alerts for account administrators, employees, or other Staff+ users, read [Notifications](notifications.md) and use `sendNotification` from `@store/sdk`. This is the shared notification mechanism for **any account code, workspace, application, or plugin**, including form handlers, payment callbacks, automation actions, and background jobs. The user does not need to mention Store or choose it as a channel: Store supplies the API; it is not a restriction on where notifications can originate.

For bursts such as registrations or orders, use [one summary per interval](notifications.md#summaries-for-high-volume-events).

Account/workspace notifications require an explicit local `source.key`. Register settings in both account and plugin code with `app.manifest('@store/notification-types', notificationTypesManifest, value)`, importing the typed handle from `@store/sdk`. Declarations are static: no `ctx`, database reads or async code. Plugins may omit the source key; their keys are always namespaced by the plugin. Read the reference for flat/grouped declarations and matching the sent source.

For staff e-mail notifications, first check the current user's `ctx.user.confirmedEmail`. A typed address is not a delivery override. If the address is absent or the user wants a different one, explain that they must add/confirm it in their profile at `/app/users/me`; an enabled e-mail preference alone is insufficient. Do not substitute Sender, set an unverified contact, or debug delivery before checking this prerequisite. See [E-mail prerequisites](notifications.md#e-mail-prerequisites).

Store generates the mail `originId` for `sendNotification`; use the normal event `id` and `typeKey`. When maintaining a direct `@app/email` call, validate any explicit `originId` against `/^[A-Za-z0-9:-]{1,64}$/`. See [Mail correlation IDs](notifications.md#mail-correlation-ids).

For requests to configure delivery for oneself, a specific employee, or system/custom roles, use the notification-settings SDK from **account/Workspace code only**, under the requesting real staff user's context. It supports read, patch, full save/copy, reset and independent role priorities. Another employee uses `profile: { scope: 'user', userId }` with Admin+ editing rights; omission means self. Plugins cannot call settings methods, even for their own source. Read [settings and inheritance](notifications.md#configure-personal-and-role-settings) for exact methods, rights and precedence. Menu-settings SDK methods are likewise account/Workspace-only. Sending and static manifest registration remain available to plugins.

Do not build a custom notification system with `@app/inbox`, `@app/feed`, Heap delivery records, direct e-mail, or Sender for this task. Select the public SDK first, then check its current typings; use lower-level APIs only when the task is specifically to implement a chat client or modify the notification subsystem itself. A work queue may complement requested notifications, not replace them. Customer messages, confirmations, and broadcasts are a separate use case: this staff API must never target ordinary users or clients; use the relevant Sender/Mailings references instead.

## Runtime and module boundaries

- Backend TypeScript runs in sandboxed V8 with platform modules and packages, without Node.js builtins, filesystem, or shell access. These limits concern application code, not local development tools.
- Imported plugin SDK function bodies are cached in consuming accounts. Keep exported wrappers thin: forward arguments to a stable `app.function` RouteRef. Put validation, parsing, policy and business logic inside that live plugin handler or its private server helpers, so plugin fixes do not require rebuilding every consumer. Preserve existing route paths and compatible arguments.
- Schedule deferred backend work with [jobs](jobs.md); server handlers do not use `setTimeout` or `setInterval`.
- Global `app` registers backend routes and jobs; handlers receive `ctx`. Vue has a global `ctx` in both script and template, with no context prop needed.
- Start every module under `shared/` with `// @shared` on its first line. Apply the same directive to non-route TSX helpers imported by Vue. Route files need no marker merely because Vue imports their RouteRefs.
- Keep tables and backend-only operations in server modules. Vue can import components, shared code, RouteRefs, and platform modules with client support, including storage display helpers.

## Read for the task

Load only references covering the change; a link does not require reading unrelated examples. Resolve linked filenames from the directory containing this `SKILL.md`.
For a business event that needs staff action—such as a submitted lead or failed payment—identify the responsible Staff+ user or role. If the task calls for notifying them, follow [Notifications](notifications.md); do not substitute a queue or invent another delivery mechanism. Do not add notifications to every page view or routine operation without a meaningful staff-facing reason.

| Task | Reference |
| --- | --- |
| Show or open a page, letter, letter folder, knowledge article, or automation; present the result of an edit | [preview.md](preview.md) |
| Create a workspace, build/change Vue UI, work with Tailwind or FontAwesome (including build warnings), or display a QR code | [coding.md](coding.md) |
| Define an endpoint, navigate, call an API, assign a domain homepage via `.chatiumrc`, or connect an editor | [routing.md](routing.md) |
| Declare static typed capabilities/settings through an SDK manifest, or define a manifest type in an SDK | [Manifests](manifests.md) |
| Define/change a table, write records, handle Money or links | [heap.md](heap.md) |
| Filter, paginate, search, aggregate, or batch-load records | [heap-filter.md](heap-filter.md) |
| Enforce access, authenticate, or work with profiles/users | [auth.md](auth.md) |
| Declare application permissions and roles, check a permission, share access to individual objects (per-resource permissions), or manage role assignments and custom roles | [RBAC](rbac.md) |
| Upload, download, read or create a file, obtain file URLs, or use `@app/storage` | [storage.md](storage.md) |
| Work with «Хранилище», «Файловое хранилище», «Мой диск» / Vault: find/reuse existing materials, folders and their settings/covers and access levels, registered files, public folder links, or a file picker | [vault.md](vault.md) |
| Schedule or cancel background work | [jobs.md](jobs.md) |
| Inspect deployed data, debug server code, or seed data | [exec.md](exec.md) |
| Read platform account logs | [Account logs](account-logs.md) |
| Inspect Store plugin permissions or install a plugin through `chatium exec` | [Store plugin installation](store-plugin-install.md) |
| Read or customize the left menu for the current user, a particular employee, or an account role through code / `chatium exec` | [Menu settings](menu-settings.md) |
| Add notifications/alerts for administrators or employees from any account/application code, or read/change the current staff user's delivery preferences at their request | [Notifications](notifications.md) |

## Specialized references

Read the article matching the task directly. Follow links inside it only when their stated condition applies. When a reference requires deployed account data, use [chatium exec](exec.md) from the relevant workspace.

### Files and Vault

Choose from the user's requested source and destination. **«Загрузи файлы в хранилище»** and **«Найди в файловом хранилище фотографии»** refer to the application **Vault** and its `@vault/sdk`; read [Vault](vault.md). Local uploads to Vault require both [CLI upload](storage.md#upload-local-files-with-the-cli) and [registration](vault.md#upload-and-register-in-vault) in the intended folder. File bytes and Vault records have separate identifiers; verify both before reporting completion.

For ordinary website or catalog uploads without a Vault source or destination in the task, use [Storage](storage.md) directly: upload the photographs, save their hashes in the application's file/image fields, and obtain display URLs with `@app/storage`. Vault registration belongs to tasks that ask to use the file-storage application; its installation alone does not change the destination.

When using materials already in Vault, resolve the [existing source](vault.md#reuse-existing-materials) before collecting files or building URLs.

### AI

Agents run conversations with history and tools; their configuration lives in `*.agent.json` source files. Edit their configuration in source; use the agent SDK to run conversations. Standalone `startCompletion` from `@start/sdk` generates text, JSON or media with callback results; `makeDecision` answers typed questions (yes/no, choice, score, image box) with probabilities in one synchronous call.

| Task | Reference |
| --- | --- |
| Create or edit an agent or department, use agents in Git branches, run conversations, or connect a transport | [Agents and SDK](ai-agents.md) |
| Validate a standalone agent JSON, choose knowledge, tools, model or limits | [Agent config](ai-agent-config.md) |
| Plan reminders, repeat follow-ups and stop autonomous work | [Agent autonomy](ai-autonomy.md) |
| Distinguish model instructions, chain context, CRM and knowledge access | [Agent context and knowledge](ai-context-and-knowledge.md) |
| Route a shared channel to one agent, hand off a customer, or verify routing in preview | [Agent routing and handoff](ai-routing-and-handoff.md) |
| Receive an agent turn's output in your function via `directOutputTool` | [Agent direct output](ai-agents.md#directoutputtool) |
| Run standalone generation with callbacks, native tools, images or video | [Generation](ai-generation.md) |
| Classify, route, score or gate on a yes/no answer, or locate an object in an image, and branch on the result | [Decisions](ai-decision.md) |
| Create an agent tool, a direct-output function, or tools for `startCompletion` | [Tools](ai-tools.md) |

### Automations

Automations runs deterministic sequences after events: conditions check state, actions perform operations, and configuration connects the steps. Use it for follow-ups after forms or payments, notifications and scheduled sequences.

| Task | Reference |
| --- | --- |
| Create/change important business actions (forms, orders, payments, sign-ups), or record a business/browser event linked to CRM or automations | [Events](automations-events.md) |
| Check a business condition without side effects | [Conditions](automations-conditions.md) |
| Create a reusable step with side effects | [Actions](automations-actions.md) |
| Inspect registered events, actions, conditions and their schemas | [Registry](automations-registry.md) |
| Create, edit, or validate a `.automationConfig.json` sequence; add its management UI when requested | [Configuration](automations-configuration.md) |
| Resolve stable automation IDs, inspect execution logs or work with Git branches and historical IDs | [Automations SDK](automations-sdk.md) |

### Chatium group chats

For private groups in the Chatium messenger (`/app/chat`), read [Group chats](chat-groups.md). Use `@chat/sdk/account` to create, edit or delete a group, add or remove people including non-staff users, assign group admins, read messages or reply as a bot. Account code can manage groups created with `ensureGroup` without a bot. Reading and sending require a bot in the group.

For Telegram groups use [Sender](sender-entities.md). For an embedded Vue chat room use [Web chat](chat-client.md).

### Sender

Sender manages customer communications over connected Telegram/VK/email/SMS and other channels. Use its server-side `@sender/sdk` for customer messages and broadcasts, deterministic bots, incoming updates and recipient management. For notifications to account administrators or employees, use [Notifications](notifications.md), not Sender.

| Task | Reference |
| --- | --- |
| Handle incoming private messages, callback buttons, group updates or raw webhooks | [Webhooks](sender-webhooks.md) |
| Send messages, read history, delete messages or call Telegram/VK APIs | [Messaging](sender-messaging.md) |
| Connect or select a channel, add or remove staff who receive its incoming message notifications, or manage chats, people, tags and Telegram groups | [Entities](sender-entities.md) |
| Pass start context or UTM data, or link CRM contacts to a messenger using deep links | [Buckets and linking](sender-linking.md) |
| Find a profile by Telegram username | [Username lookup](sender-telegram-username.md) |
| Report on message sends, delivery, reads, clicks, blocks, errors or latency | [Sender analytics](sender-analytics.md) |
| Test incoming/outgoing messages, callbacks, attachments and delivery failures without a real messenger or mailbox | [Internal test transport](sender-test-transport.md) |

### Mailings

Read [Mailings](mailings.md) when creating or changing letters. It distinguishes new letters in Mailings storage from existing legacy YAML letters inside a `type: emails` process workspace; preserve the latter when extending that workspace. For stored letters, use the Mailings SDK to read a letter by path or send it from a template.

### Google

`@google/sdk` connects Google accounts to Chatium code. Use it for meetings, calendar synchronization, external Drive files, spreadsheets, documents and presentations.

- Call methods with `(ctx, params)` and check `{ ok, result }`: `result` contains data on success or an error message on failure. Calendar watch/sync methods also return an `error` code.
- `emailAddress` selects the connected account; if omitted, the configured default is used. Calendar also falls back for an invalid email. If no default is configured when fallback is needed, the call fails.
- Calendar requires account authorization and Calendar scopes. Drive/Sheets/Docs/Slides use `non_sensitive` OAuth (master mode).

| Task | Reference |
| --- | --- |
| Find, create, reschedule or delete meetings; add Google Meet or recurrence | [Calendar events](google-calendar-events.md) |
| Watch calendar changes, maintain a local copy and renew subscriptions | [Calendar sync](google-calendar-sync.md) |
| Read or update files, create folders, or resolve file access through `/app/google` | [Drive](google-drive.md) |
| Read or write cells, create spreadsheets or format sheets | [Sheets](google-sheets.md) |
| Read, create or edit text documents | [Docs](google-docs.md) |
| Create or edit presentations | [Slides](google-slides.md) |

### Advertising APIs

Use the server-side `@ads-cabinet/sdk` for live Yandex.Direct and VK Ads API access through connected cabinets. Before API calls, check that the Store application `adscabinet` is installed and the selected platform's cabinet is authorized. If the application is absent, tell the user to connect **«Рекламные кабинеты»**; if authorization or credentials are missing, tell them exactly what to configure in `/app/adscabinet`. Read [Advertising cabinets](ads-cabinet.md) for these checks, account selection, SDK methods, and error handling. An API integration request does not authorize installing the application or changing advertising campaigns.

### Analytics

Use recorded ClickHouse data for traffic reports, funnels, ad spend, acquisition cost and revenue attribution. These articles describe the schemas and queries through `queryAi` from `@traffic/sdk`.

| Task | Reference |
| --- | --- |
| Analyze visits, devices, pages, time on site or recorded business events | [Traffic](analytics-traffic.md) |
| Analyze ad spend, CAC, ROI, ROAS or attribution by source ID/UTM | [Attribution](analytics-attribution.md) |

### Other tasks

| Task | Reference |
| --- | --- |
| Build a Vue web chat for support, a shared room, a webinar, or an AI agent | [chat-client.md](chat-client.md) |
| Embed a GetCourse form | [getcourse-form.md](getcourse-form.md) |
| Push realtime backend updates to a browser over a socket | [realtime.md](realtime.md) |
| Build a live UI, choose/limit polling, or eliminate N+1 and repeated requests | [performance.md](performance.md) |
| Render a video stored in Chatium | [video.md](video.md) |
| Translate UI strings or edit `*.lang.yml` files | [i18n.md](i18n.md) |
| Save a customer form and capture its CRM/analytics event, including a form that sends the customer on to a messenger bot | [forms.md](forms.md) |
| Build a purchase form, create a CRM order, open checkout or grant access after payment | [CRM orders](crm-orders.md) |
| Create Pay sandbox in the current account with `ensureSandboxProvider`, test an order with `startDealSandboxPayment`; implement payment integrations, receipts, saved-card charges or payment reports | [payments.md](payments.md) |
| Accept bonuses, tokens or an internal wallet balance through Pay; implement quote/debit/refund adapters or delegated balance charges | [internal-balance-payments.md](internal-balance-payments.md) |
| Implement an external Pay provider, register full or partial transfers, or issue provider-side receipts | [payment-providers.md](payment-providers.md) |
| Refund a payment or handle refund lifecycle hooks | [payment-refunds.md](payment-refunds.md) |
| Create a PDF asynchronously from HTML or a URL | [pdf.md](pdf.md) |
| Hash, sign, encrypt, or perform other cryptographic work | [crypto.md](crypto.md) |
| Store API keys, client secrets, OAuth tokens or TLS client keys; call an API with mutual TLS; refresh OAuth tokens | [secrets.md](secrets.md) |
| Serve `robots.txt` or `sitemap.xml` | [seo.md](seo.md) |
| Integrate Bitrix24 | [bitrix24.md](bitrix24.md) |
| Integrate AmoCRM | [amocrm.md](amocrm.md) |
| Reply to Instagram comments, check follows, send Direct messages with buttons, or handle Instagram button presses through Meta | [meta-instagram.md](meta-instagram.md) |
| Add Yandex OAuth to a custom sign-in page | [yandex-oauth.md](yandex-oauth.md) |

## API source of truth

Before relying on an API signature, inspect the package's exported `.d.ts` files available in the current project or in a source explicitly provided by the user. References explain behavior, invariants, integration flow, and pitfalls; some also carry a minimal contract where typings were unavailable. If the relevant typings are missing, use that documented contract when present and report that type verification is unavailable. Otherwise request the missing declarations or documentation rather than inventing a signature.

Before finishing, obtain fresh results from the project's available checks (such as typecheck, build, and relevant tests). Fix causes rather than hiding errors with broad `any`, assertions, suppressions, or weakened schemas; narrow, justified assertions are acceptable. Report unavailable checks and unrelated existing failures separately, and distinguish local checks from deployed runtime verification.

Run `chatium typecheck <paths...>` on the folders or files you changed: it checks them and their imports, using less memory than a bare `chatium typecheck` of the whole account. When a change alters an export, add every folder that imports it.

## Show the result

When the user asks to see an entity, or after completing a change to a page,
letter, letter series, knowledge article, or automation, open its rendered UI in the
available preview panel. Follow [preview.md](preview.md) for the actual
entity routes, branch selection, and Mailings folder limitations. Give a
link as well; do not claim the preview opened unless the tool succeeded.
Process maps and their presentation milestones belong to the `processes`
skill. For an agent page use the route in [preview.md](preview.md).

## Publishing and branch preview

Publishing changes to `main` publishes them to production. Publishing to any other branch publishes a branch version.

To preview a published branch, set this browser cookie on the account's site. Replace only `<branchName>` with the target branch name:

```
__chtmPreviewMode__=account:<branchName>
```

For a direct link, set the `__chtmPreviewMode__` query parameter to `account:<branchName>` using URL encoding. Preserve existing query parameters and put the query before any `#` fragment; see [preview.md](preview.md).
