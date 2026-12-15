# Store plugin installation

Use the public `@store/sdk` methods from `chatium exec`. Both methods require an Admin user and an account-code caller. Installation is an account mutation that can grant the plugin access to account data; a general request to inspect or debug an account does not authorize it.

```ts
import { getPluginInstallInfo, installPlugin } from '@store/sdk'

const preview = await getPluginInstallInfo(ctx, 'plugin-slug')
return preview
```

Use `getPluginInstallInfo(ctx, slug)` to read the Store permission summary and exact access modes. `permissions` lists the declared paths available for review in Store, including optional modes. If `unavailablePermissions` is true, tell the user that Store provides a limited list.

If `includedInTemplate` is true, the active template provides access without an additional purchase. When deploying a template, check `getAvailableTemplates(ctx)` and its `includedApps` first. For missing apps, send the admin to `ctx.account.url('/app/store/template~' + template.slug)` to review permissions and confirm installation. Recheck `installed` afterwards.

When the user has authorized installation, run:

```ts
import { installPlugin } from '@store/sdk'

return await installPlugin(ctx, 'plugin-slug')
```

`installPlugin(ctx, slug)` accepts published, available plugins. It returns `{ status, plugin, userMessage, requiresUserNotification, warning? }`. When `paymentRequired` is false, `status` is `installed`, `already_installed`, or `installed_with_warnings`; `plugin.permissions` is read again after a new installation. When a separate purchase is required, it returns `status: 'checkout_required'` and a top-level `storeUrl`. Nothing is installed in that case. Do not call `installPlugin` for a plugin the user has not asked to install.

**After every call, tell the user what happened.** Include `userMessage` in the final response, or convey its full meaning in the user's language. For `checkout_required`, state that the plugin is paid, was not installed, and that the user needs to install it themselves; link to `storeUrl`. For an installed plugin, include the short Store permission summary. Use the access modes from the SDK when the user asks for detailed permissions. If `warning` is present, report it too. Do not quietly install a plugin or reduce the disclosure to “done.” The SDK flag is a reminder; the agent's response is what informs the user.

The permission list describes the application’s declared access. An empty list with `unavailablePermissions: false` means it declares no additional permissions. For `read-optional`, `write-optional`, and `write-or-read`, preserve the exact mode instead of claiming a stronger right was granted.

The SDK raises `STORE_PLUGIN_NOT_AVAILABLE` for an unlisted/unavailable plugin and `STORE_PLUGIN_PERMISSIONS_UNAVAILABLE` when its permission metadata cannot be verified. It also rejects malformed slugs and non-account callers. Handle `checkout_required` as a normal result. If execution times out or errors after installation may have started, inspect with `getPluginInstallInfo` before retrying; the first call may already have installed it. Report any unverified outcome to the user.
