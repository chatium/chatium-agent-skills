# Creator SDK (`@store/sdk`)

Этот справочник про управление кабинетом. Для проверки лицензии, чтения опций,
расходования ресурсов и заказов в коде плагина см. [Store SDK плагина](plugin-commerce-sdk.md).

API вызывается серверным кодом аккаунта/Workspace под реальным Developer/Owner.
Проверь exports в текущих `.d.ts`; при отсутствии свежих методов обнови `chatium get-typings`.
Если нужного метода нет в runtime, проверь версию и сообщи, какой шаг пока недоступен;
не подменяй методы прямым доступом к таблицам. Примеры ниже исполняются из checkout
нужного аккаунта согласно [exec](../../chatium-development/exec.md).

## Начальное чтение и подключение

```sh
chatium exec --write <<'TS'
import { getCreatorContext, beginCreatorConnection } from '@store/sdk'
const state = await getCreatorContext(ctx)
if (state.connected) return { connected: true, profile: state.profile }
if (state.links.employeeApproval) return { action: 'approve-employee', url: state.links.employeeApproval }
const next = await beginCreatorConnection(ctx)
return { action: next.action, url: next.approvalUrl, expiresAt: next.expiresAt }
TS
```

Для каждого значения `action` используй текст и адресата из [первого входа](onboarding.md#первый-вход). После подтверждения проверь `connected:true`. Начальное чтение также выполняется с `--write`.
Ссылка временная, токен не сохраняют в исходниках/документации.
`getCreatorContext` без подключения доступен для диагностики. Справочники и discovery
исходных плагинов тоже доступны до подключения; остальные операции требуют его.

## Методы

Все методы принимают `ctx` первым аргументом; ниже показан второй аргумент.
Отказы — исключения с кодом/сообщением; submission возвращает проверяемый результат.

| Метод | Аргумент | Результат |
| --- | --- | --- |
| `getCreatorContext` | нет | accountId/accountHost/userId, connected, connectionId, profile или null, publicationAccess или null, links |
| `beginCreatorConnection` | нет | action, approvalUrl, expiresAt. Для сотрудника повторно использует его действующий запрос |
| `disconnectCreatorAccount` | нет | success; отзывает разрешение текущего пользователя, сохраняет привязку аккаунта |
| `updateCreatorProfile` | `{expectedUpdatedAt, patch}` | обновлённый profile |
| `getCreatorCatalogOptions` | нет | categories, skillCategories, languages, permissionOptions |
| `listCreatorSolutions` | `{kind,limit?,offset?}` | карточки своего кабинета; limit 1–100, default 50, offset 0–10000 |
| `getCreatorSolution` | `{kind,id}` | карточка, publicationIssues, issueLinks, links.editor, links.pricing, links.permissions, permissionUpdateIssues, declaredPermissions, unavailablePermissions, reviewRounds |
| `createCreatorTemplate` | `{slug,fields}` | новый черновик шаблона |
| `updateCreatorSolution` | `{kind,id,expectedUpdatedAt,patch}` | обновлённая карточка |
| `getCreatorPluginSources` | нет | directories и apps исходного аккаунта |
| `registerCreatorPlugin` | `{directory,slug}` | карточка собственного нативного плагина |
| `installCreatorPlugin` | `{id}` | slug, url, permissions, requiresUserNotification |
| `getCreatorPluginTestAccounts` | `{id}` | editable, maximum, allocated, accounts |
| `updateCreatorPluginTestAccount` | `{id,account,enabled}` | список тестовых аккаунтов и ссылки на установку |
| `createCreatorTemplateUpload` | нет | uploadUrl, expiresInSeconds, fieldName |
| `setCreatorTemplateArchive` | `{id,hash,expectedUpdatedAt}` | карточка с новой revision |
| `getCreatorTemplateArchive` | `{id}` | archiveUrl, expiresAt, revision |
| `requestCreatorPublication` | `{kind,id,expectedUpdatedAt,sourceUrl?,sourceDirectory?,requestedSlug?,creatorReply?,permissions?}` | `{success,issues}` и при отказе issueLinks. Для опубликованного приложения см. [запрос прав](lifecycle.md#права-после-публикации) |
| `withdrawCreatorPublication` | `{kind,id,expectedUpdatedAt}` | карточка без заявки; published не меняется |
| `unpublishCreatorSolution` | `{kind,id,expectedUpdatedAt}` | карточка с isPublished=false; покупки не удаляются |

`kind` = `plugin` или `template`. `id` — ID карточки Store. Идентификатор креатора
не входит ни в один изменяющий SDK-метод. Подключения разных аккаунтов одного кабинета
могут работать с общими карточками, но native registration/install ограничены исходным аккаунтом.

## Доступ сотрудника через агента

Вызови `listCreatorAgentEmployees(ctx, {search})` в рабочем аккаунте через `chatium exec --write`. Метод ищет среди реальных разработчиков и владельцев этого аккаунта. В `items` есть `userId`, имя `name`, подтверждённая почта `email` или `null` и текущее состояние `hasAccess`. Без поиска возвращается первая страница. Для следующей передай `offset: nextOffset`, пока `nextOffset` не станет `null`.

По просьбе «дай Анне доступ» вызови `setCreatorAgentEmployeeAccess(ctx, {userId, enabled: true})` для однозначно найденной Анны. Если совпадений несколько, предложи выбрать по имени и почте. Уточни, какой именно доступ нужен, если из разговора неясно, что речь об агенте креатора. При отзыве передай `enabled: false`. Ответ содержит `userId`, `hasAccess` и `changed`. Значение `changed: false` означает, что нужное состояние уже было установлено. После тайм-аута перечитай состояние. Объясни владельцу, что сотрудник сможет работать со всеми решениями профиля, включая решения из других аккаунтов.

Если сотрудника нет в списке, проверь рабочий аккаунт и роль сотрудника. Системную роль меняют отдельно. При `STORE_CREATOR_CONNECTION_REQUIRED` перечитай контекст и выбери шаг для этого сотрудника. При `STORE_CREATOR_OWNER_REQUIRED` дай `getCreatorContext().links.employeeInvitation` для конкретного коллеги: он нажимает **Запросить доступ** под своим пользователем. Появившуюся ссылку подтверждает владелец. Если прямую выдачу поручил сам владелец, вначале используй SDK. Подтверждением результата служит `hasAccess:true` либо `connected:true` в контексте самого сотрудника. Отдельное рабочее место сотруднику для отправки решения на проверку не требуется.

## Поля

Profile содержит id/name/slug/email/description/site/supportUrl/termsUrl/policyUrl/telegram,
imageHash|null, acceptedAgreement (только чтение), updatedAt. Patch допускает только
публичные строковые поля и `imageHash`. `imageHash:null` очищает логотип; отсутствие поля
сохраняет прежнее значение. owner/команда/реквизиты/согласие в patch не входят.

Карточка (`CreatorSolution`) содержит kind/id/slug/title/shortDescription/description,
landingUrl (HTTPS-адрес или null), iconHash|null, imageHashes, categoryIds, languages, supportsSkills, hasFunctionality,
skills, updatedAt, isPublished, reviewRequestedAt|null, revision|null, hasArchive,
pluginId|null. Архивный hash в DTO не раскрывается, для доступа есть отдельный метод.

Patch/fields: title (до 200), shortDescription (до 1000), description (до 60000),
iconHash|null, imageHashes (до 50), categoryIds (до 50), languages (`ru`/`en`),
supportsSkills, hasFunctionality, skills (до 100). Поддержка скиллов по умолчанию выключена,
функциональность включена. Хотя бы одно должно оставаться включённым. При выключении
supportsSkills список навыков очищается; при hasFunctionality=false функциональные
категории очищаются. Не отправляй эти флаги без намерения изменить соответствующее свойство.

В `fields` нового шаблона и `patch` обоих видов решений можно указать
`landingUrl` — полный HTTPS-адрес до 2000 символов без логина и пароля.
Пропуск в patch сохраняет ссылку, `null` или пустая строка её удаляет.
При `STORE_CREATOR_INVALID_LANDING_URL` исправь адрес. Настройка показа
описана в [инструкции по карточке](lifecycle.md#лендинг-решения).

SDK обновления карточки не меняет slug, владельца, native PID, тарифы, платежные признаки,
системное меню или публикацию. Изображения — ранее загруженные доступные для витрины image hashes;
сами бинарные изображения не входят в patch. Для изображений используй обычный
[Storage](../../chatium-development/storage.md), а для ZIP — специальный сценарий шаблона.

## Пример изменения

```sh
chatium exec --write <<'TS'
import { getCreatorSolution, updateCreatorSolution } from '@store/sdk'
const ref = { kind: 'plugin' as const, id: 'ID_КАРТОЧКИ' }
const current = await getCreatorSolution(ctx, ref)
return await updateCreatorSolution(ctx, {
  ...ref,
  expectedUpdatedAt: current.updatedAt,
  patch: { shortDescription: 'CRM с автоматической сводкой сделки' }
})
TS
```

Для добавления скилла сначала прочитай текущий список и справочник категорий.
`skills` заменяет **весь** массив: сохрани записи, которые пользователь не просил удалять.

```ts
const current = await getCreatorSolution(ctx, {kind: 'template', id})
const updatedSkills = current.skills.filter(s => s.id !== 'deal-summary')
updatedSkills.push({
  id: 'deal-summary', title: 'Сводка сделки',
  description: 'Собирает договорённости и предлагает следующий шаг по доступной сделке.',
  categoryIds: [actualSkillCategoryId],
  usage: 'Попросите агента подготовить сводку выбранной сделки. Требуется доступ к CRM.'
})
return await updateCreatorSolution(ctx, {
  kind: 'template', id, expectedUpdatedAt: current.updatedAt,
  patch: {supportsSkills: true, skills: updatedSkills}
})
```

`actualSkillCategoryId` и `id` берутся из чтения, а не из примера. Для нового шаблона
минимум `{slug:'my-template',fields:{title:'Мой шаблон'}}` создаёт черновик без архива.
Далее заполни описания, языки/категории и загрузи ZIP; не отправляй пустой черновик на проверку.

## Конкурентность и повтор

На изменения передавай точное `updatedAt` последнего чтения. При `STORE_CREATOR_CONFLICT`
перечитай карточку/профиль, сравни чужие изменения и примени только нужный patch. Не повторяй
со старым timestamp, не заменяй полную карточку старым снимком. Если менялось то же поле,
согласуй итог с человеком.

После таймаута чтение состояния предшествует повтору. Новый template slug уникален:
при конфликте не создавай `-2` автоматически; найди свою созданную карточку по списку.
Регистрация повторяет ту же пару directory/slug. Для отправленной заявки достаточно
свежего чтения reviewRequestedAt. Не инициируй бесконечные retries.

## Включить приложения в шаблон

Найди шаблон и приложения через `listCreatorSolutions(ctx, { kind: 'template' })`
и `listCreatorSolutions(ctx, { kind: 'plugin' })`. При необходимости пройди страницы
через `limit` и `offset`. Выбирай приложения с `canIncludeInTemplate: true` из того же
профиля. Нужен строковый `id` карточки Store. Числовой `pluginId` здесь не подходит.

Объясни креатору, что доступ к приложениям входит во все тарифы, включая бесплатный.
Если платное приложение попадёт в бесплатный комплект, предупреди об этом до сохранения.
При создании передай `fields.linkedPluginIds` в `createCreatorTemplate`.
Чтобы добавить приложение в существующий шаблон, сохрани прежние связи.

```ts
const ref = { kind: 'template' as const, id: templateCardId }
const template = await getCreatorSolution(ctx, ref)
const linkedPluginIds = [...new Set([...(template.linkedPluginIds ?? []), applicationCardId])]
await updateCreatorSolution(ctx, {
  ...ref, expectedUpdatedAt: template.updatedAt, patch: { linkedPluginIds }
})
return (await getCreatorSolution(ctx, ref)).linkedPluginIds
```

Массив целиком заменяет состав, максимум 50 карточек. Для удаления исключи
нужный ID. Передай `[]` только для очистки всего списка. Сверь ответ с запросом.
В кабинете это раздел «Приложения в составе шаблона». Покупатель подтверждает
список и права в своём аккаунте. Изменение состава не запускает установку у клиентов.

## Включить шаблоны в приложение

Найди нужные карточки в `listCreatorSolutions(ctx, { kind: 'template' })` своего
профиля. При большом списке используй `limit` и `offset`. Выбери ID карточек по
названиям. Для просьбы «добавь шаблон» сохрани прежний состав.

```ts
const app = await getCreatorSolution(ctx, { kind: 'plugin', id: applicationCardId })
const linkedTemplateIds = [...new Set([...(app.linkedTemplateIds ?? []), templateCardId])]
return await updateCreatorSolution(ctx, {
  kind: 'plugin', id: app.id, expectedUpdatedAt: app.updatedAt, patch: { linkedTemplateIds }
})
```

Проверь результат повторным чтением. Чтобы убрать шаблон, исключи его ID из массива.
Пустой массив очищает состав. В кабинете это раздел «Шаблоны в составе приложения».
Клиент получает опубликованные шаблоны автоматически через `getAvailableTemplates(ctx)`
на время установки и действия тарифа приложения. Если получатель убрал шаблон
в своём аккаунте, он исчезает и из выдачи SDK до повторной установки. Отдельно приобретённый доступ
к тому же шаблону действует на собственных условиях.
