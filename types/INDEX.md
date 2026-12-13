# TypeScript declarations

- `control-plane/v1`: [unified Agent Control Plane across runtimes, tasks, providers, and plugins](control-plane.v1.d.ts),
  governed by [Unified Agent Control Plane v1](../.agents/docs/control-plane/v1.md).

- `platform-conversation-continuation/v1`: [explicit Platform continuation preview, start and reconcile](platform-conversation-continuation.v1.d.ts),
  governed by [Platform conversation continuation v1](../.agents/docs/platform-capabilities/conversation-continuation-v1.md). Contract only; it does not establish Host support.

- `platform-runtime-catalog/v1`: [runtime, service and model targets](platform-runtime-catalog.v1.d.ts),
  governed by [runtime catalog v1](../.agents/docs/platform-capabilities/runtime-catalog-v1.md).

- `platform-execution-policy/v1`: [observed session execution and approval policy](platform-execution-policy.v1.d.ts),
  governed by [execution policy v1](../.agents/docs/platform-capabilities/execution-policy-v1.md).
- `platform-background-task-read/v1`: [non-interactive task read](platform-background-task-read.v1.d.ts),
  governed by [background task read v1](../.agents/docs/platform-capabilities/background-task-read-v1.md).

- `channel-terminal-intent/v1`: [explicit terminal send correlation](channel-terminal-intent.v1.d.ts); see [semantics](../.agents/docs/channel-runtime/terminal-intent-v1.md).

- `channel-forward/v1`: [independent forwarding and receipts](channel-forward.v1.d.ts), governed by [forward v1](../.agents/docs/channel-runtime/forward-v1.md).
- `channel-thread-forward/v1`: [native topic forwarding and receipts](channel-thread-forward.v1.d.ts), governed by [thread forward v1](../.agents/docs/channel-runtime/thread-forward-v1.md).

- `channel-outbound/v2`: [inline richtext and verified native mentions](channel-outbound.v2.d.ts); `channel-runtime/v3`: [additive outboundV2 service](channel-runtime.v3.d.ts).

- `channel-outbound/v1`: [outbound descriptors and scoped capabilities](channel-outbound.v1.d.ts).
- `channel-runtime/v2`: [explicit runtime and adapter successor](channel-runtime.v2.d.ts).
  Both follow [outbound v1](../.agents/docs/channel-runtime/outbound-v1.md), preserving runtime v1.

This index maps the exact public subpaths in [package.json](../package.json)
to their declarations and specification topics. Prefix each subpath below with
`@cordisx/protocol/`. The topic pages own version semantics and successor
navigation; a subpath version does not imply that every wire document was
reissued at that version.

The [Agent avatar helpers](../runtime/agent-avatar.v1.js) and
[Visuals helpers](../runtime/visuals.v1.js) have runtime exports; the other
entrypoints provide declarations rather than executable services. Host
availability is established by the consuming Host, separately from this index.
Run `npm run typecheck` for the strict positive and negative fixtures; package
installation checks are described in [conformance](../conformance/README.md).

## Agent and Session

| Public subpath               | Declaration                                                        | Specification or wire definition                                                                                                                     |
| ---------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `agents/v1`                  | [agents.v1.d.ts](agents.v1.d.ts)                                   | [Specification](../.agents/docs/agent-runtime/README.md#public-services)                                                                             |
| `agent-create-policy/v1`     | [agent-create-policy.v1.d.ts](agent-create-policy.v1.d.ts)         | [Future Agent Session creation policy](../.agents/docs/platform-capabilities/agent-create-policy-v1.md)                                              |
| `sessions/v1`                | [sessions.v1.d.ts](sessions.v1.d.ts)                               | [Specification](../.agents/docs/agent-runtime/README.md#sessionevent-truth)                                                                          |
| `entities/v1`                | [entities.v1.d.ts](entities.v1.d.ts)                               | [Specification](../.agents/docs/entities/README.md)                                                                                                  |
| `approval/v1`                | [approval.v1.d.ts](approval.v1.d.ts)                               | [Specification](../.agents/docs/agent-runtime/README.md#approval-seam)                                                                               |
| `approval/v2`                | [approval.v2.d.ts](approval.v2.d.ts)                               | [Specification](../.agents/docs/agent-runtime/README.md#approval-seam)                                                                               |
| `approval/v3`                | [approval.v3.d.ts](approval.v3.d.ts)                               | [Specification](../.agents/docs/agent-runtime/README.md#approval-seam)                                                                               |
| `agent-admission/v1`         | [agent-admission.v1.d.ts](agent-admission.v1.d.ts)                 | [Specification](../.agents/docs/agent-runtime/README.md#public-entrypoints)                                                                          |
| `agent-admission/v2`         | [agent-admission.v2.d.ts](agent-admission.v2.d.ts)                 | [Specification](../.agents/docs/agent-runtime/README.md#public-entrypoints)                                                                          |
| `agent-admission/v3`         | [agent-admission.v3.d.ts](agent-admission.v3.d.ts)                 | [Specification](../.agents/docs/agent-runtime/README.md#public-entrypoints)                                                                          |
| `agent-admission/v4`         | [agent-admission.v4.d.ts](agent-admission.v4.d.ts)                 | [Specification](../.agents/docs/agent-runtime/README.md#public-entrypoints)                                                                          |
| `agent-admission/v5`         | [agent-admission.v5.d.ts](agent-admission.v5.d.ts)                 | [Specification](../.agents/docs/agent-runtime/README.md#public-entrypoints)                                                                          |
| `agent-admission/v6`         | [agent-admission.v6.d.ts](agent-admission.v6.d.ts)                 | [Specification](../.agents/docs/agent-runtime/README.md#public-entrypoints)                                                                          |
| `agent-detail-navigation/v1` | [agent-detail-navigation.v1.d.ts](agent-detail-navigation.v1.d.ts) | [Current Session detail ref projection and Host-owned opaque navigation](../.agents/docs/agent-detail-navigation/README.md)                          |
| `agent-detail-navigation/v2` | [agent-detail-navigation.v2.d.ts](agent-detail-navigation.v2.d.ts) | [Explicit historical detail capability methods; frozen v1 retained](../.agents/docs/agent-detail-navigation/v2.md)                                   |
| `agent-page-admission/v1`    | [agent-page-admission.v1.d.ts](agent-page-admission.v1.d.ts)       | [Page composer origin, exact delivery reservation, and fresh Room route claim](../.agents/docs/agent-page-admission/README.md)                       |
| `agent-page-admission/v2`    | [agent-page-admission.v2.d.ts](agent-page-admission.v2.d.ts)       | [Host-derived page command completion and fresh Room navigation round trip](../.agents/docs/agent-page-admission/README.md#v2-completion-round-trip) |
| `agent-loop/v1`              | [agent-loop.v1.d.ts](agent-loop.v1.d.ts)                           | [Specification](../.agents/docs/agent-loop/README.md)                                                                                                |
| `agent-loop/v2`              | [agent-loop.v2.d.ts](agent-loop.v2.d.ts)                           | [Specification](../.agents/docs/agent-loop/README.md)                                                                                                |
| `agent-loop/v3`              | [agent-loop.v3.d.ts](agent-loop.v3.d.ts)                           | [Specification](../.agents/docs/agent-loop/README.md)                                                                                                |
| `agent-loop/v4`              | [agent-loop.v4.d.ts](agent-loop.v4.d.ts)                           | [Specification](../.agents/docs/agent-loop/README.md)                                                                                                |
| `agent-avatar/v1`            | [agent-avatar.v1.d.ts](agent-avatar.v1.d.ts)                       | [Specification](../.agents/docs/agent-avatar/README.md)                                                                                              |

## Host UI and services

- [Model Providers V1](model-providers.v1.d.ts): owner-bound provider branding and supplemental selector entries; see [semantics](../.agents/docs/model-providers-v1.md).

Conversation Shell entries are frozen compatibility exports. Their presence does
not require a Host shell service; see the topic's ownership statement.

| Public subpath                     | Declaration                                                                    | Specification or wire definition                                                                                                                      |
| ---------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `agent-conversation-shell/v1`      | [agent-conversation-shell.v1.d.ts](agent-conversation-shell.v1.d.ts)           | [Specification](../.agents/docs/agent-conversation-shell/README.md)                                                                                   |
| `agent-conversation-shell/v2`      | [agent-conversation-shell.v2.d.ts](agent-conversation-shell.v2.d.ts)           | [Specification](../.agents/docs/agent-conversation-shell/README.md)                                                                                   |
| `agent-conversation-shell/v3`      | [agent-conversation-shell.v3.d.ts](agent-conversation-shell.v3.d.ts)           | [Specification](../.agents/docs/agent-conversation-shell/README.md)                                                                                   |
| `agent-conversation-shell/v4`      | [agent-conversation-shell.v4.d.ts](agent-conversation-shell.v4.d.ts)           | [Specification](../.agents/docs/agent-conversation-shell/README.md)                                                                                   |
| `agent-conversation-shell/v5`      | [agent-conversation-shell.v5.d.ts](agent-conversation-shell.v5.d.ts)           | [Specification](../.agents/docs/agent-conversation-shell/README.md)                                                                                   |
| `agent-conversation-shell/v6`      | [agent-conversation-shell.v6.d.ts](agent-conversation-shell.v6.d.ts)           | [Specification](../.agents/docs/agent-conversation-shell/README.md)                                                                                   |
| `agent-conversation-shell/v7`      | [agent-conversation-shell.v7.d.ts](agent-conversation-shell.v7.d.ts)           | [Specification](../.agents/docs/agent-conversation-shell/README.md)                                                                                   |
| `agent-conversation-shell/v8`      | [agent-conversation-shell.v8.d.ts](agent-conversation-shell.v8.d.ts)           | [Composer command context; reuses v7 wire family](../.agents/docs/agent-conversation-shell/README.md)                                                 |
| `agent-conversation-shell/v9`      | [agent-conversation-shell.v9.d.ts](agent-conversation-shell.v9.d.ts)           | [Bootstrap composer command context; reuses v8 exports](../.agents/docs/agent-conversation-shell/README.md)                                           |
| `connector-service/v1`             | [connector-service.v1.d.ts](connector-service.v1.d.ts)                         | [Specification](../.agents/docs/connector-service/README.md)                                                                                          |
| `channel-runtime/v1`               | [channel-runtime.v1.d.ts](channel-runtime.v1.d.ts)                             | [Specification](../.agents/docs/channel-runtime/README.md)                                                                                            |
| `channel-manager/v2`               | [channel-manager.v2.d.ts](channel-manager.v2.d.ts)                             | [Manager v2 and target issuance](../.agents/docs/channel-runtime/README.md#channel-manager-v2-operations-logs-and-ingress)                            |
| `platform-fast-mode/v1`            | [platform-fast-mode.v1.d.ts](platform-fast-mode.v1.d.ts)                       | [Session speed settings](../.agents/docs/platform-capabilities/fast-mode-v1.md)                                                                       |
| `platform-model-change/v1`         | [platform-model-change.v1.d.ts](platform-model-change.v1.d.ts)                 | [Idle model change](../.agents/docs/platform-capabilities/creation-settings-v1.md#in-place-model-changes)                                             |
| `platform-creation-settings/v1`    | [platform-creation-settings.v1.d.ts](platform-creation-settings.v1.d.ts)       | [Session creation settings](../.agents/docs/platform-capabilities/creation-settings-v1.md)                                                            |
| `message-origin/v1`                | [message-origin.v1.d.ts](message-origin.v1.d.ts)                               | [Display-only message origin](../.agents/docs/message-origin-v1.md)                                                                                   |
| `message-envelope/v1`              | [message-envelope.v1.d.ts](message-envelope.v1.d.ts)                           | [Display-only structured message envelope](../.agents/docs/message-envelope-v1.md)                                                                    |
| `mesh/v1`                          | [mesh.v1.d.ts](mesh.v1.d.ts)                                                   | [CordisX Mesh v1 peer fabric, desired state, and RPC](../.agents/docs/mesh/v1.md)                                                                     |
| `platform-turn-files/v1`           | [platform-turn-files.v1.d.ts](platform-turn-files.v1.d.ts)                     | [Turn files](../.agents/docs/platform-capabilities/turn-files-and-history-v1.md)                                                                      |
| `platform-history-activity/v1`     | [platform-history-activity.v1.d.ts](platform-history-activity.v1.d.ts)         | [History activity](../.agents/docs/platform-capabilities/turn-files-and-history-v1.md)                                                                |
| `platform-input-receipt/v1`        | [platform-input-receipt.v1.d.ts](platform-input-receipt.v1.d.ts)               | [Turn input receipt](../.agents/docs/platform-capabilities/input-receipt-v1.md)                                                                       |
| `platform-provider/v1`             | [platform-provider.v1.d.ts](platform-provider.v1.d.ts)                         | [Source-fenced Node provider registration](../.agents/docs/platform-provider/README.md)                                                               |
| `platform-provider/v2`             | [platform-provider.v2.d.ts](platform-provider.v2.d.ts)                         | [Safe model mapping factory projection successor](../.agents/docs/platform-provider/README.md#factory-configuration-v2)                               |
| `host-dom/v1`                      | [host-dom.v1.d.ts](host-dom.v1.d.ts)                                           | [Specification](../.agents/docs/platform-capabilities/host-dom-v1.md)                                                                                 |
| `navigation-collection-actions/v1` | [navigation-collection-actions.v1.d.ts](navigation-collection-actions.v1.d.ts) | [Specification](../.agents/docs/navigation-collection-actions/README.md)                                                                              |
| `manager-collection/v1`            | [manager-collection.v1.d.ts](manager-collection.v1.d.ts)                       | [Specification](../.agents/docs/manager-collection/README.md)                                                                                         |
| `manager-settings-navigation/v1`   | [manager-settings-navigation.v1.d.ts](manager-settings-navigation.v1.d.ts)     | [Host-owned visual groups and diagnostic projection](../.agents/docs/manager-settings-navigation/groups-v1.md)                                        |
| `manager-settings-navigation/v2`   | [manager-settings-navigation.v2.d.ts](manager-settings-navigation.v2.d.ts)     | [Exact public Slot provenance and projection v2](../.agents/docs/manager-settings-navigation/groups-v1.md#public-runtime-provenance)                  |
| `manager-settings-navigation/v3`   | [manager-settings-navigation.v3.d.ts](manager-settings-navigation.v3.d.ts)     | [Five-group catalog, surface-v11 identity, and projection v3](../.agents/docs/manager-settings-navigation/groups-v2.md)                               |
| `manager-content-navigation/v1`    | [manager-content-navigation.v1.d.ts](manager-content-navigation.v1.d.ts)       | [Specification](../.agents/docs/manager-content-navigation/README.md)                                                                                 |
| `manager-content-navigation/v2`    | [manager-content-navigation.v2.d.ts](manager-content-navigation.v2.d.ts)       | [Specification](../.agents/docs/manager-content-navigation/v2.md)                                                                                     |
| `manager-content-navigation/v3`    | [manager-content-navigation.v3.d.ts](manager-content-navigation.v3.d.ts)       | [Specification](../.agents/docs/manager-content-navigation/v3.md)                                                                                     |
| `manager-content-navigation/v4`    | [manager-content-navigation.v4.d.ts](manager-content-navigation.v4.d.ts)       | [Specification](../.agents/docs/manager-content-navigation/v4.md)                                                                                     |
| `manager-content-navigation/v5`    | [manager-content-navigation.v5.d.ts](manager-content-navigation.v5.d.ts)       | [Specification](../.agents/docs/manager-content-navigation/v5.md)                                                                                     |
| `transient-canvas/v1`              | [transient-canvas.v1.d.ts](transient-canvas.v1.d.ts)                           | [Specification](../.agents/docs/transient-canvas/README.md)                                                                                           |
| `managed-service/v1`               | [managed-service.v1.d.ts](managed-service.v1.d.ts)                             | Renderer-safe managed-service auth, health, login, subscriptions, and CLIProxyAPI upstream catalog and independent read-only account projection (v1). |
| `visuals/v1`                       | [visuals.v1.d.ts](visuals.v1.d.ts)                                             | [Owner-local providers and immutable data/theme projection](../.agents/docs/visuals/README.md)                                                        |
| `raster-image/v1`                  | [raster-image.v1.d.ts](raster-image.v1.d.ts)                                   | [Bounded PNG snapshot after product-specific composition](../.agents/docs/raster-image/README.md)                                                     |
| `brand-icon/v1`                    | [brand-icon.v1.d.ts](brand-icon.v1.d.ts)                                       | [Host semantic or bounded raster brand icon](../.agents/docs/brand-icon/README.md)                                                                    |
| `marketplace/v7`                   | [marketplace.v7.d.ts](marketplace.v7.d.ts)                                     | [Authority-bound v7 discovery and exact v2 trust](../.agents/docs/marketplace/README.md)                                                              |
| `marketplace/v8`                   | [marketplace.v8.d.ts](marketplace.v8.d.ts)                                     | [Scoped and unscoped npm artifact discovery](../.agents/docs/marketplace/README.md)                                                                   |

## Package documents

| Public subpath                  | Declaration                                                              | Specification or wire definition                                                                             |
| ------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| `plugin-manifest/v6`            | [plugin-manifest.v6.d.ts](plugin-manifest.v6.d.ts)                       | [Specification](../.agents/docs/manifests/README.md)                                                         |
| `plugin-manifest/v7`            | [plugin-manifest.v7.d.ts](plugin-manifest.v7.d.ts)                       | [Specification](../.agents/docs/manifests/README.md)                                                         |
| `plugin-manifest/v8`            | [plugin-manifest.v8.d.ts](plugin-manifest.v8.d.ts)                       | [v8 schema; see the manifests topic for predecessor semantics](../schemas/plugin-manifest.v8.schema.json)    |
| `plugin-manifest/v9`            | [plugin-manifest.v9.d.ts](plugin-manifest.v9.d.ts)                       | [Platform provider service successor](../.agents/docs/platform-provider/README.md)                           |
| `plugin-manifest/v13`           | [plugin-manifest.v13.d.ts](plugin-manifest.v13.d.ts)                     | [Host-bound runtime exact-request scope](../.agents/docs/platform-capabilities/runtime-exact-request-v13.md) |
| `plugin-package/v8`             | [plugin-package.v8.d.ts](plugin-package.v8.d.ts)                         | [v8 schema; see the manifests topic for predecessor semantics](../schemas/plugin-package.v8.schema.json)     |
| `plugin-package/v9`             | [plugin-package.v9.d.ts](plugin-package.v9.d.ts)                         | [Manifest v9 package successor](../.agents/docs/manifests/README.md#runtime-and-package-manifest-v9)         |
| `plugin-package/v13`            | [plugin-package.v13.d.ts](plugin-package.v13.d.ts)                       | [Digest-pinned manifest v13 packaging](../.agents/docs/manifests/README.md#runtime-and-package-manifest-v13) |
| `plugin-generation-artifact/v1` | [plugin-generation-artifact.v1.d.ts](plugin-generation-artifact.v1.d.ts) | [Immutable browser ESM graph](../.agents/docs/plugin-generation-artifact/README.md)                          |

## Agent task approval binding

- [`agent-task-binding/v1`](agent-task-binding.v1.d.ts): optional
  `AgentTaskApprovals` and `AgentTaskOwnership`;
  [normative contract](../.agents/docs/agent-task-binding/README.md).

## Agent task creation

- [`agent-task/v1`](agent-task.v1.d.ts): optional `AgentTasks` create/query service;
  [normative contract](../.agents/docs/agent-task/README.md).

## Repository-only declarations

[icon-theme.v1.d.ts](icon-theme.v1.d.ts) accompanies the
[icon-theme specification](../.agents/docs/icon-theme/README.md). It is not
currently listed in the package export map; this index does not invent an npm
subpath for it. Its semantic catalog and compatibility requirements remain in
the specification and [schema index](../schemas/README.md).

## Controlled visuals successor

- [extension-point-visual/v1](extension-point-visual.v1.d.ts) — [semantic visual seats](../.agents/docs/extension-point-visuals/README.md).
- [plugin-manifest/v10](plugin-manifest.v10.d.ts) — exact interaction capability declarations.

- [plugin-package/v10](plugin-package.v10.d.ts) — digest-pinned manifest v10 packaging.

- Composer dictation status: [`extension-point-visual.v2.d.ts`](extension-point-visual.v2.d.ts), optional successor to v1.

- [Visual drag v1](../.agents/docs/extension-point-drag-v1.md): optional generation-scoped drag handle.

- `agent-tools/v1`: [declarations](agent-tools.v1.d.ts), [plugin Agent tools](../.agents/docs/agent-tools/README.md).

- `agent-conversation-shell/v10`: [declarations](agent-conversation-shell.v10.d.ts), [authenticated plugin command messages](../.agents/docs/agent-conversation-shell/README.md#v10-authenticated-plugin-command-messages).

- [Visual interactions v1](../.agents/docs/extension-point-interactions-v1.md): independent entity drag and controlled menus.

## Additive presentation capabilities

| Import                          | Types                                                                    | Contract                                                                               |
| ------------------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| `entity-settings-navigation/v1` | [entity-settings-navigation.v1.d.ts](entity-settings-navigation.v1.d.ts) | [Exact settings target](../.agents/docs/entity-settings-navigation/v1.md)              |
| `manager-self-configuration/v1` | [manager-self-configuration.v1.d.ts](manager-self-configuration.v1.d.ts) | [Owner-derived plugin configuration](../.agents/docs/manager-self-configuration/v1.md) |
| `route-link-resolution/v1`      | [route-link-resolution.v1.d.ts](route-link-resolution.v1.d.ts)           | [Canonical route links](../.agents/docs/route-link-resolution/v1.md)                   |
| `controlled-markdown-editor/v1` | [controlled-markdown-editor.v1.d.ts](controlled-markdown-editor.v1.d.ts) | [Controlled editor](../.agents/docs/controlled-markdown-editor/v1.md)                  |

- [Local usage v1](../.agents/docs/usage-v1.md): profile-scoped durable usage and manifest/package v11.

- [`agent-task-permission/v1`](agent-task-permission.v1.d.ts): Host-only task source and accepted-routing authority lease; [normative contract](../.agents/docs/agent-task-permission/README.md).
- [`plugin-manifest/v12`](plugin-manifest.v12.d.ts): task approval scopes with independent optional existing route scopes.
- [`plugin-package/v12`](plugin-package.v12.d.ts): digest-pinned runtime manifest v12 packaging.

- [Visual interactions v2](../.agents/docs/extension-point-interactions-v2.md): bounded icon menus and keyboard submenus.

| `plugin-http/v1` | [plugin-http.v1.d.ts](plugin-http.v1.d.ts) | [Specification](../.agents/docs/plugin-http/README.md) |

| `agent-loop-control/v1` | [agent-loop-control.v1.d.ts](agent-loop-control.v1.d.ts) | [Specification](../.agents/docs/agent-loop/control-v1.md) |

- [Entity execution context v1](entity-execution-context.v1.d.ts): owned project/projectless bindings and task context resolution.

- [Entity execution context v2](entity-execution-context.v2.d.ts): explicit per-operation projectless intent.

- [Notifications v1](notifications.v1.d.ts): owner-bound user notifications and dismiss handles.

- [Dialogs v1](dialogs.v1.d.ts): modal handles, body mounts and structured actions.

- [Embedded schema form v1](schema-form.v1.d.ts): controlled drafts shared across page, panel and dialog bodies.
- [`current-user/v1`](current-user.v1.d.ts): [current Host user display profile](../.agents/docs/current-user.md), bounded metadata without native credentials.

- [Isolated game UI v1](isolated-game-ui.v1.d.ts): HTML resources and bounded snapshot/action bridge.
- `page/v4`: [Page v4 types](page.v4.d.ts), [standard header images and menus](../.agents/docs/ui-contributions/page-v4.md).

- [`plugin-http/v2`](plugin-http.v2.d.ts): [explicit secure session retention and recovery](../.agents/docs/plugin-http/v2.md).

## Managed local sources

- `plugin-http/v3`: [types](plugin-http.v3.d.ts), [specification](../.agents/docs/plugin-http/v3.md).
- `managed-source/v1`: [types](managed-source.v1.d.ts), [canonical runtime](../runtime/managed-source.v1.js), [specification](../.agents/docs/plugin-http/v3.md). This runtime serializes signed payloads; it does not provide signing authority.

| `local-wallet/v1` | `local-wallet.v1.d.ts` | Host-profile local wallet enrollment, signatures and classified work |
| `plugin-http/v4` | `plugin-http.v4.d.ts` | Fresh original-account enrollment and local wallet operations |

- `local-work-settlement/v1`: [types](local-work-settlement.v1.d.ts), [specification](../.agents/docs/local-work-settlement/v1.md), [receipt pin validation](../runtime/local-work-settlement.v1.js).

- `wallet-spend/v1`: [types](wallet-spend.v1.d.ts), [specification](../.agents/docs/wallet-spend/v1.md), [fixture](../test-vectors/wallet-spend.v1.json).

- `wallet-pool/v1`: [types](wallet-pool.v1.d.ts), [specification](../.agents/docs/wallet-pool/v1.md).

`managed-service-runtime/v1` also declares optional reasoning capabilities and context windows on managed native routes, with Host capability negotiation; see [Managed Service](../.agents/docs/managed-service/README.md).

## Progressive startup

| Public subpath        | Declaration                                          | Specification                                                                        |
| --------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `startup/v1`          | [startup.v1.d.ts](startup.v1.d.ts)                   | [Startup v1](../.agents/docs/startup/README.md)                                      |
| `startup-runtime/v1`  | [startup-runtime.v1.d.ts](startup-runtime.v1.d.ts)   | [Startup v1](../.agents/docs/startup/README.md)                                      |
| `plugin-manifest/v15` | [plugin-manifest.v15.d.ts](plugin-manifest.v15.d.ts) | [Manifest v15](../.agents/docs/manifests/README.md#runtime-and-package-manifest-v15) |
| `plugin-package/v15`  | [plugin-package.v15.d.ts](plugin-package.v15.d.ts)   | [Manifest v15](../.agents/docs/manifests/README.md#runtime-and-package-manifest-v15) |

The `startup-runtime/v1` entry also exports `StartupManagedServiceConfigurationV1`,
`StartupManagedServiceApplyInputV1`, `StartupManagedServiceApplyV1` and the optional
Node module `StartupManagedServiceConfigV1`; see the
[optional Node instance configuration](../.agents/docs/startup/instance-configuration-v1.md).

## Managed-service web entry

| Public subpath                         | Declaration                                                                            | Contract                                                                                                                                                |
| -------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `managed-service-web-entry/v1`         | [managed-service-web-entry.v1.d.ts](managed-service-web-entry.v1.d.ts)                 | [Read-only web entry](../.agents/docs/managed-service/web-entry-v1.md)                                                                                  |
| `managed-service-web-entry-runtime/v1` | [managed-service-web-entry-runtime.v1.d.ts](managed-service-web-entry-runtime.v1.d.ts) | [Node declaration and ownership proof](../.agents/docs/managed-service/web-entry-v1.md)                                                                 |
| `managed-service-console/v1`           | [managed-service-console.v1.d.ts](managed-service-console.v1.d.ts)                     | [Native mount](../.agents/docs/managed-service/authenticated-console-v1.md), [browser entry](../.agents/docs/managed-service/browser-console-v1.md)     |
| `managed-service-console-runtime/v1`   | [managed-service-console-runtime.v1.d.ts](managed-service-console-runtime.v1.d.ts)     | [Native exchange](../.agents/docs/managed-service/authenticated-console-v1.md), [browser ticket](../.agents/docs/managed-service/browser-console-v1.md) |

Identity successors: [Manager collection v2](manager-collection.v2.d.ts) and
[Channel Manager v3](channel-manager.v3.d.ts) retain frozen predecessor methods
and explicitly select identity-bearing snapshots.

- `@cordisx/protocol/channel-service-config/v2`: launcher-only connection configuration with persistent display names and receive selectors; see [compatibility](../.agents/docs/channel-runtime/config-v2.md).
- `@cordisx/protocol/channel-service-config/v3`: pending tenant identity; see [compatibility](../.agents/docs/channel-runtime/config-v3.md).

- [Channel Manager v4](channel-manager.v4.d.ts) adds Host-owned [conversation policy v1](channel-conversation-policy.v1.d.ts) read/configuration surfaces.

- [Channel Manager v6](channel-manager.v6.d.ts) adds [reply policy v2](channel-conversation-policy.v2.d.ts), its Host form and owned-service facade; see [reply routing](../.agents/docs/channel-runtime/reply-routing-v2.md).

- [Channel Manager v5](channel-manager.v5.d.ts) adds the explicit
  [owned-service facade](../.agents/docs/channel-runtime/manager-v5-service-owner.md);
  inherited delegated methods retain their permission behavior.

| `plugin-manifest/v16` | [plugin-manifest.v16.d.ts](plugin-manifest.v16.d.ts) | [Channel exact-request writes](../.agents/docs/platform-capabilities/channel-exact-request-v16.md) |
| `plugin-package/v16` | [plugin-package.v16.d.ts](plugin-package.v16.d.ts) | [Channel manifest v16 packaging](../.agents/docs/platform-capabilities/channel-exact-request-v16.md) |
| `plugin-manifest/v17` | [plugin-manifest.v17.d.ts](plugin-manifest.v17.d.ts) | [Static UI, route, and activation contributions](../.agents/docs/manifests/v17.md) |
| `plugin-package/v17` | [plugin-package.v17.d.ts](plugin-package.v17.d.ts) | [Manifest v17 packaging](../.agents/docs/manifests/v17.md) |

- [Manager content navigation v6](manager-content-navigation.v6.d.ts): account identity, statuses and counts before tabs.
- [Channel Manager v8](channel-manager.v8.d.ts): one Host-owned connection configuration and optional-secret form.
- [Channel Manager v7](channel-manager.v7.d.ts): Host-owned inline credential and policy forms.

- [Channel workflow v9](channel-manager.v9.d.ts), [conversation policy v3](channel-conversation-policy.v3.d.ts), [chat execution settings v1](chat-execution-settings.v1.d.ts), and [plugin documentation v1](plugin-documents.v1.d.ts).

- [Channel Manager v10](channel-manager.v10.d.ts): remote conversation identity, local transport activity and many-to-many local bindings; see [authority and compatibility](../.agents/docs/channel-runtime/manager-v10-conversations.md).

- [Channel Manager v11](channel-manager.v11.d.ts): Host-owned sectioned settings forms and a live own-service settings destination; see [settings and compatibility](../.agents/docs/channel-runtime/manager-v11-settings.md).

- [Channel Manager v12](channel-manager.v12.d.ts) and [task settings v1](channel-task-settings.v1.d.ts): [scoped models and exact permissions](../.agents/docs/channel-runtime/task-settings-v1.md).
- [Channel task settings v2](channel-task-settings.v2.d.ts): [runtime-aware defaults and permissions](../.agents/docs/channel-runtime/task-settings-v2.md).
- [Channel Provider continuation v1](channel-provider-continuation.v1.d.ts): [explicit history-preserving Provider continuation](../.agents/docs/channel-runtime/provider-continuation-v1.md).

- [Channel remote history v1](channel-remote-history.v1.d.ts): [bounded remote history and account/policy authorization](../.agents/docs/channel-runtime/remote-history-v1.md).
- [Channel thread history v1](channel-thread-history.v1.d.ts): [topic pagination and verified anchor/topic association](../.agents/docs/channel-runtime/thread-history-v1.md).
- [Channel message search v1](channel-message-search.v1.d.ts): [bounded conversation search and authoritative hit verification](../.agents/docs/channel-runtime/message-search-v1.md).
- [Channel historical resources v1](channel-historical-resources.v1.d.ts): [account- and policy-authorized preparation, status and bounded bytes](../.agents/docs/channel-runtime/historical-resources-v1.md).
- [Channel message read v1](channel-message-read.v1.d.ts): [account- and policy-authorized single-message lookup](../.agents/docs/channel-runtime/message-read-v1.md).
- [Channel message operations v1](channel-message-operations.v1.d.ts): [scoped mutation, pagination and discovery](../.agents/docs/channel-runtime/message-operations-v1.md).
- [Channel bounded card actions v1](channel-card-actions.v1.d.ts): [owned publication and normalized readback](../.agents/docs/channel-runtime/card-actions-v1.md); standalone authenticated launcher operations, not a new ctx getter.

- [Channel outbound v3](channel-outbound.v3.d.ts) and [runtime v4](channel-runtime.v4.d.ts): [typed links, scoped prepared images and standalone inline code](../.agents/docs/channel-runtime/outbound-v3.md).

- [Channel Manager v13](channel-manager.v13.d.ts): [independent Channel creation defaults inherited from general profile defaults](../.agents/docs/channel-runtime/manager-v13-creation-defaults.md).

- [Agent context v1](agent-context.v1.d.ts): [current occupancy and threshold observation](../.agents/docs/agent-context/README.md).
- [Agent turn control v1](agent-turn-control.v1.d.ts): [owner-fenced exact-turn interruption](../.agents/docs/agent-context/README.md#exact-turn-control).
- [Channel Manager v14](channel-manager.v14.d.ts): [Host-owned continuation defaults](../.agents/docs/channel-runtime/manager-v14-continuation.md).
- [Channel Manager v15](channel-manager.v15.d.ts): [snapshot-only presentation capabilities](../.agents/docs/channel-runtime/manager-v15-presentation.md).
- [Channel Manager v16](channel-manager.v16.d.ts): [explicit configuration-only presentation](../.agents/docs/channel-runtime/manager-v16-configuration-presentation.md).

- [Logical conversation continuation v1](conversation-continuation.v1.d.ts): [cross-provider modes and scoped history](../.agents/docs/conversation-continuation/v1.md).

- [Channel model priority v1](channel-model-priority.v1.d.ts): [ordered task creation policy](../.agents/docs/channel-runtime/model-priority-v1.md).

- [Platform question replies](platform-question.v1.d.ts) bind a response to one current runtime request.
