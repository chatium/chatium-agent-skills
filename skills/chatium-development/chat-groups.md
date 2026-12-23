# Закрытые группы в мессенджере Chatium

Используй `@chat/sdk/account` в серверном коде аккаунта с установленным `/app/chat`. Методы групп работают с основными чатами с видимостью «Только участники». У открытых каналов свои методы (`listChannels`, `getChannel`, `listChannelParticipants`, `sendChannelMessage`). Личные переписки и ветки в список групп не входят.

| Задача | Что нужно |
| --- | --- |
| Создать группу, изменить настройки, управлять участниками и администраторами, удалить группу | Для кода аккаунта бот необязателен. Управлять можно только группами, созданными через `ensureGroup` |
| Найти группы, получить состав или прочитать сообщения | Передай ID бота-участника в `participantUserId`. Подходят и группы, созданные вручную |
| Отправить сообщение или ответить в группе | Передай в `authorUserId` ID бота, который состоит в группе и может в неё писать |

SDK работает с правами кода аккаунта. В HTTP-обработчике проверь права инициатора на операцию и целевую группу. Определяй допустимых участников и бота на сервере. Проверяй `result.success` перед чтением результата. При `success: false` разбери `code` и `error`. Из плагинов вызовы разрешены только `agent-process`, которому для управления группой нужен `ownerBotUserId`.

## Создать группу и выдать доступ

Используй стабильный `externalKey` в пределах аккаунта (1–160 символов). Сохрани возвращённый `groupId` рядом с объектом, для которого создали чат. Для участников бери ID реальных пользователей Chatium (`Real`) этого аккаунта. Добавлять можно и пользователей без роли «Сотрудник». Email, телефон и ID контакта Sender для этого не подходят.

```ts
import { ensureGroup, addGroupParticipants } from '@chat/sdk/account'

async function admitToTeam(ctx: app.Ctx, teamId: string, userId: string) {
  const group = await ensureGroup(ctx, {
    externalKey: `team:${teamId}`,
    title: 'Команда проекта',
  })
  if (!group.success) throw new Error(group.error)

  const { groupId } = group
  const result = await addGroupParticipants(ctx, { groupId, userIds: [userId] })
  if (!result.success) throw new Error(result.error)
  return { groupId, added: result.added }
}
```

При создании можно передать в `ensureGroup` до 100 ID в `participantUserIds`. Повторный вызов с тем же ключом возвращает `created: false` и прежний `groupId`, сохраняя состав, роли и настройки. Поэтому пример отдельно вызывает `addGroupParticipants` при каждом вступлении.

**Новые участники видят историю группы.** Для команды, которой нужна отдельная переписка, выбери другой ключ. Ссылка `/app/chat/go?g=<groupId>` открывает группу, но сама по себе не даёт доступа.

Группа может быть пустой. Без `ownerBotUserId` у неё нет персонального владельца. Если боту предстоит читать и отправлять сообщения, его можно сразу сделать владельцем через `ownerBotUserId`. Для уже созданной группы этот параметр проверяет владение. Повторный `ensureGroup` не назначает нового владельца.

## Изменить существующую группу

Вызывай методы как `method(ctx, { groupId, ... })` с сохранённым ID.

| Метод | Параметры помимо `groupId` и результат |
| --- | --- |
| `addGroupParticipants` и `removeGroupParticipants` | `userIds` содержит от 1 до 100 ID за вызов. В `added` или `removed` попадают только изменившиеся ID. Повторное добавление сохраняет роли. Удаление участника сохраняет его членство в отдельных ветках |
| `setGroupParticipantRole` | `userId` действующего участника и `role: 'admin'` для назначения или `'member'` для снятия администратора. Меняет только роль в группе. Права администратора аккаунта сохраняются |
| `updateGroup` | Передай хотя бы одно поле из `title` (1–200 символов), `about`, `imageHash` и `writePolicy` (`'all'` или `'admins'`). Пустая строка очищает описание или изображение. Пропущенные поля сохраняются |

Методы состава и ролей работают с людьми. Через них нельзя добавить бота, удалить владельца или сменить его роль. `updateGroup` и `setGroupParticipantRole` возвращают `changed`.

При `writePolicy: 'all'` пишут все участники, при `'admins'` — только владелец и администраторы группы. Для новой группы объявлений задай `writePolicy: 'admins'` сразу в `ensureGroup` и проверь, кто сможет публиковать. Участники с ролью «Владелец», «Разработчик» или «Админ» в аккаунте уже имеют права администратора группы.

## Исключить участника или удалить группу

Для исключения человека используй `removeGroupParticipants`. Даже пустая группа сохраняет историю.

Только по запросу на удаление самой группы вызывай `deleteGroup(ctx, { groupId })`. Метод удаляет историю **для всех участников** и сохраняет отдельные ветки. При успехе он возвращает `deleted: true`. Для повтора используй только исходный ID. После удаления старый ID даст `not_found`, а `ensureGroup` с освободившимся ключом создаст новый чат.

## Прочитать и ответить от бота

Используй пользователя типа `Bot` с ролью «Сотрудник» или выше. Встроенная Леночка для этих методов недоступна. Если бота ещё нет в существующей группе, её администратор может добавить его в веб-версии через «Настройки группы» → «Добавить в группу». Членство обязательно даже для бота с правами администратора аккаунта. При отсутствии доступа запрос по `groupId` вернёт `not_found`.

- `listGroups(ctx, { participantUserId })` возвращает группы бота. `getGroup(ctx, { groupId, participantUserId })` возвращает `group` с `participantCount` и `participant?.canWrite`.
- `listGroupParticipants(ctx, { groupId, participantUserId })` возвращает `participants` с ID, типами и ролями. У списков групп и участников есть `limit`, `offset` и `hasMore`.
- `listGroupMessages(ctx, { groupId, participantUserId })` по умолчанию возвращает последние 50 сообщений без веток, от старых к новым. Счётчик непрочитанных сохраняется. Можно задать `limit` от 1 до 100. Для более ранних сообщений передай `beforeId`, для новых — `afterId`. Выбери один курсор за вызов. Проверяй `hasMore`, поскольку системные сообщения пропускаются.

```ts
import { sendGroupMessage } from '@chat/sdk/account'

async function reply(
  ctx: app.Ctx, groupId: string, botId: string, messageId: string, text: string,
) {
  const result = await sendGroupMessage(ctx, {
    groupId,
    authorUserId: botId,
    replyTo: messageId,
    text,
  })
  if (!result.success) throw new Error(result.error)
  return result.message.id
}
```

Для ответа используй ID сообщения из той же группы. Для отдельной публикации пропусти `replyTo`. Можно передать текст с Markdown, до 10 вложений `files: [{ hash, name }]` из Chatium Storage или оба поля. При `sendPush: false` сообщение и счётчики обновятся без пуша. Если писать могут только администраторы, проверь `group.participant?.canWrite` для бота-автора.

[Группы в Chat SDK](https://dev.chatium.ru/app/knowledge/~/framework-chatium/chat-sdk/gruppy.md) · [Примеры управления группой](https://dev.chatium.ru/app/knowledge/~/framework-chatium/chat-sdk/upravlenie-gruppoy.md)
