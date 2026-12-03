# Platform task creation settings

A Host may accept the versioned [settings document](../../../schemas/platform-creation-settings.v1.schema.json) as the optional `settings` property of `tasks.create`. The documented [Platform authorization](README.md) applies to the exact provider, model and canonical working directory. Requests with settings create an empty session. Initial model input requires a separate authorized submission.

The selected model advertises `creation-settings/v1` in its features. Each `reasoning-effort/<id>` reflects a value the provider reports for this model. An empty selection inherits the provider default. A caller must check the actual model and its features again after changing providers. A Host validates them in the bound provider generation before dispatch.

`restrict-configured-mcp/v1` permits disabling named, presently configured MCP servers or all servers configured at creation. `restrict-mcp-tools/v1` permits disabling individual tools on named servers. A request can only narrow the effective policy for the destination. Duplicate server entries, overlapping server and tool restrictions, arbitrary commands, endpoints, authentication and raw configuration are invalid. Consumers cannot register a server, enable an excluded tool, change an approval rule or select a built-in tool through this surface.

Where `review-mcp/v1` is advertised, the caller may request `reviewMcp: true` instead of supplying restrictions. A Host-owned review presents the bounded catalog and transport category to the user for that creation. It shows the source and destination and applies only the user's explicit selection. The plugin receives no endpoint, credential or inventory from the review. Cancellation, a disposed generation, an unavailable catalog or changed target prevents dispatch. Unsupported Hosts omit the feature. A Host must never silently drop a requested restriction.

After creating a task the Host checks the effective settings in the new session and compares the tool projection with the permitted baseline. A successful creation with settings returns its actual session and `settingsStatus` of `applied` or `unconfirmed`. The latter requires reconciliation and must not automatically start a turn. A failed or lost response must not trigger automatic creation of a duplicate session. The scope is a snapshot at creation; future policy changes remain under Host and runtime control.

See the [TypeScript declaration](../../../types/platform-creation-settings.v1.d.ts).

## In-place model changes

A model advertising `configure-idle-model/v1` can be selected within an idle session of the same provider via the versioned `configure-model-v1` task control action. The [request](../../../schemas/platform-model-change.v1.schema.json) supplies the complete session, expected current model, new model and optional supported effort. It requires an exact-request control grant at use. Ordinary static task-control declarations do not authorize the new operation. The Host rechecks the generation, model catalog, active session, idle turns and expected model before dispatch. It requires fresh, target-specific evidence of effective settings and verifies the session projection before confirming success. Another client may subsequently change the settings.

On failure, consumers preserve the original draft and reconcile uncertain effects before retry. Across providers or runtimes, create a new session. A continuation must disclose and obtain agreement for the context to transfer. No previous permissions transfer to the destination.

A restricted creation must record the intent before native dispatch. The Host binds the exact
returned session to the intent durably. Before continuation or further input it checks the
source, directory and effective restriction for that session. When an interrupted creation
cannot be attributed safely, retain history access where authorized and suspend further
execution. An uncorrelated native source label alone cannot authorize recovery. The per-tool
check requires a complete connected catalog and positive evidence for retained tools;
an empty or failed inventory cannot establish that a restriction took effect.
