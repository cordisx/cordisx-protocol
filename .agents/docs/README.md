# Protocol Specifications

This directory is the human-readable normative source for the CordisX plugin
protocol. Topic pages own version navigation; the [TypeScript index](../../types/INDEX.md)
maps exact package entrypoints. [Schemas](../../schemas/README.md) describe wire
shapes, while [conformance](../../conformance/README.md) checks behavior. Their
roles and change requirements are defined in the [maintenance rules](../rules/README.md).

## Packages, configuration, and trust

- [Marketplace](marketplace/README.md): discovery feeds and [trust](marketplace/trust.md).
- [Manifests](manifests/README.md), [lifecycle](lifecycle/README.md), and
  [distribution](distribution/README.md): versioned package/runtime documents,
  explicit local sources, dependency graphs, activation, and rollback.
- [Plugin generation artifacts](plugin-generation-artifact/README.md): immutable
  browser ESM graphs, confined relative resources, shared Host modules, demand,
  and generation-owned style cleanup.
- [Plugin bundles](plugin-bundles/README.md): explicit-local bundle artifacts,
  member ownership, coordinated operations, and Host Manager projections.
- [Plugin configuration](plugin-configuration/README.md) and
  [service configuration](service-configuration/README.md): validation, Host forms,
  revisions, secrets, and application/restart boundaries.
- [Platform provider service](platform-provider/README.md): source-fenced Node
  provider definitions, redacted factory inputs, bounded broker calls, and
  Host-owned Fleet publication.
- [Platform capabilities](platform-capabilities/README.md), including the
  [runtime catalog](platform-capabilities/runtime-catalog-v1.md) and
  [platform conversation continuation v1](platform-capabilities/conversation-continuation-v1.md)
  (contract only): portable provider,
  model, Session, identity, and permission contracts, with versioned permission
  successors, [runtime exact-request scopes](platform-capabilities/runtime-exact-request-v13.md),
  [optional permission deferral v7](platform-capabilities/optional-permission-deferral-v7.md),
  [Certified plugin policy v8](platform-capabilities/certified-plugin-policy-v8.md),
  [Agent creation policy](platform-capabilities/agent-create-policy-v1.md),
  and a separately authorized Host DOM bridge.
- [Publisher grants](publisher-grants.md): external-publisher commerce descriptors,
  signed statements, device binding, and activation-registry boundaries.

- [Plugin HTTP](plugin-http/README.md): exact-origin consent, opaque credentials and cancellable bounded requests.

## Agent, Session, and external services

- [Unified Agent Control Plane v1](control-plane/v1.md): higher-order symmetrical Host control plane across `runtimes`, `tasks`, `providers`, and `plugins`, with `operationId` idempotency, structured error codes, and SSE task event envelopes.
- [CordisX Mesh v1](mesh/v1.md): symmetric peer-to-peer cluster topology, mutual Ed25519 request signing and HLC ordering, cross-peer principal assertions and RBAC, unified 4-object declarative desired state with local-only fencing, and Phase 1 peer RPC envelopes.

- [Message origin v1](message-origin-v1.md) defines an optional display-only prefix for text from different sources.
- [Message envelope v1](message-envelope-v1.md) defines the `@cordisx/message/2 ` structured message envelope with exact-length context fencing, fail-closed parsing, `@cordisx/message/1 ` delegation, and context redaction.

- [Agent and Session runtime](agent-runtime/README.md): Agent handles, persistent
  SessionEvent facts, approvals, and the versioned admission entrypoints.
- [Agent task permissions](agent-task-permission/README.md): command-bounded
  Host provenance, exact approval grants, and manifest/package v12 coexistence
  with ordinary route approvals.
- [Agent task approval binding and ownership](agent-task-binding/README.md):
  required existing approval registration before submission, explicit same-Session
  recovery and genuine owner handles after acceptance.
- [Agent tasks](agent-task/README.md): context-validated, owner-scoped durable
  create-and-submit with pre-bound tools and read-only reconciliation queries.
- [Agent detail navigation](agent-detail-navigation/README.md): read-only
  current Session-to-detail reference projection and Host-owned opaque detail
  navigation without raw URLs or Agent acquisition.
- [Product-page Agent admission](agent-page-admission/README.md): Host-issued
  page composer origins, exact target-scoped pre-submit delivery, and explicit
  fresh-Room route claims without reusing Conversation Shell origins.
- [Entities](entities/README.md): profile-local Agent source files, templates,
  deterministic revisions, and AgentDefinition resolution.
- [AgentLoop](agent-loop/README.md): independently versioned v1-v4 bindings,
  commands, delivery, approvals, and operation causation.
- [Agent events](agent-events/README.md) and [history](agent-history/README.md):
  versioned event delivery and read-only historical projections.
- [Agent avatars](agent-avatar/README.md): stable identity references and portable
  canonicalization helpers.
- [Channel runtime](channel-runtime/README.md) and
  [task gateway](channel-task-gateway/README.md): sourced messages, complete
  binding identities, redacted state, and launcher-side dispatch authorization.
- [Historical resources v1](channel-runtime/historical-resources-v1.md): independent account- and policy-authorized preparation, status and bounded bytes; not an additional plugin runtime facade.
- [Connector service](connector-service/README.md): descriptors, bound public
  clients, authorization, ordered subscriptions, and disposal.
- [Managed service](managed-service/README.md): owner-bound projections,
  explicit-click login/logout controls, definition actions, and compatibility.

## UI contracts

- [Model Providers V1](model-providers-v1.md): experimental provider catalog and supplemental selector contributions.
- [Structured UI](ui-contributions/README.md): contributions, commands, routes,
  pages, outlets, and their compatibility boundaries.
- [Extension points](extension-points/README.md),
  [UI extension catalog](ui-extension-catalog/README.md), and
  [slot control plane](slots/control-plane-v1.md): descriptors, authorization,
  selection, structured contribution families, and lifecycle.
- [Conversation Shell](agent-conversation-shell/README.md): frozen compatibility
  wire families and their separate composer command-context successors. These
  exports do not require a Host shell service; the topic records product ownership.
- [Manager content navigation](manager-content-navigation/README.md): declaration
  and projection version map, including localized finite-choice configuration.
- [Manager collections](manager-collection/README.md) and
  [navigation collection actions](navigation-collection-actions/README.md):
  queries, structured rows, commands, copy, confirmation, and feedback.
- [Manager settings tabs](manager-settings-tabs/README.md) and
  [settings navigation](manager-settings-navigation/README.md): structured settings
  surfaces, Host-owned page chrome, and the versioned visual group catalog.
- [Visuals](visuals/README.md): owner-local providers, detached immutable data,
  effective theme projection, generation-scoped cleanup, and contained rendering.
- [Raster images](raster-image/README.md): bounded PNG snapshots after
  product-specific composition, without URL, SVG, DOM, callback, or product semantics.
- [Brand icons](brand-icon/README.md): Host semantic tokens or structured,
  validated raster-image/v1 snapshots for Host-owned branded surfaces.
- [Icon themes](icon-theme/README.md),
  [reasoning presentation](reasoning-intensity-presentation/README.md),
  [session backdrops](session-backdrop-presentation/README.md), and
  [transient canvas](transient-canvas/README.md): bounded visual contracts.
- [Plugin DevTools console](plugin-devtools-console.md): attributed, redacted,
  generation-fenced Host diagnostics.

## Maintainer material

- [Desktop delegated Send v1 proposal](platform-capabilities/desktop-delegated-send-v1-proposal.md) requests external caller review.

[Release operations](../maintainers/release.md) and
[dated adoption notes](../maintainers/adoption-notes.md) are outside the normative
specification layer. They record repository operations and historical handoffs;
contract availability here does not establish deployment or consumer acceptance.

- [Extension point visuals v1](extension-point-visuals/README.md): experimental controlled visual seats and exact interaction authority.

- [Visual drag v1](extension-point-drag-v1.md): optional generation-scoped drag handle.

- [Plugin Agent tools](agent-tools/README.md): generation-bound Skill resources and restricted CLI invocation.

- [Visual interactions v1](extension-point-interactions-v1.md): independent entity drag and controlled menus.

- [Entity settings navigation](entity-settings-navigation/README.md): exact definition settings availability and opening.
- [Manager self-configuration](manager-self-configuration/README.md): owner-derived opening of a plugin's own actionable configuration.
- [Route link resolution](route-link-resolution/README.md): authenticated canonical route links.
- [Controlled Markdown editor](controlled-markdown-editor/README.md): controlled editing and selection capability.

- [Local usage v1](usage-v1.md): profile-scoped durable usage and manifest/package v11.

- [Visual interactions v2](extension-point-interactions-v2.md): bounded icon menus and keyboard submenus.

- [Restricted content](restricted-content.md): bounded declarative scenes and owner-bound action dispatch.

- [Work usage v2](usage-work-v2.md): independent work ledger with Host game task exclusion.

- [Entity execution context v1](entity-execution-context/README.md): projectless/default project bindings without changing existing Sessions.

- [Explicit projectless context v2](entity-execution-context/v2.md): no-project conversations independent of saved Entity defaults.

- [Notifications v1](notifications-v1.md): owner-bound messages, actions and user suppression policy.

- [Dialogs v1](dialogs-v1.md): owner-bound modal bodies with structured Host chrome.

- [Embedded schema form](schema-form.md): shared controlled form bodies.
- [Current user display profile v1](current-user.md): bounded read-only display metadata and opaque local subject, with no credential or identity attestation.

- [Isolated game UI v1](isolated-game-ui.md): experimental HTML resource and snapshot/action bridge, with explicit trust limitations.

- [Managed local sources and HTTP v3](plugin-http/v3.md): pinned local source identity and classified work submission.

- [Plugin HTTP v4: Host-profile local wallet authority](plugin-http/v4.md)

- [Durable admitted work settlement v1](local-work-settlement/v1.md)

- [Local wallet spend v1](wallet-spend/v1.md): native exact-terms authorization, bounded consumption and local commerce.

- [Wallet pool v1](wallet-pool/v1.md): optional Economy-owned collateral and settlement capability.

- [Progressive startup v1](startup/README.md): manifest v15 declarations, target waiting, Node preparation and safe pre-binding observation.

- [Managed-service web entry v1](managed-service/web-entry-v1.md): owner-bound read-only management origins with current-generation ownership proof.

- [Manager collection identity visuals v2](manager-collection/v2.md).
- [Channel Manager v3 identity projection](channel-runtime/manager-v3-identity.md).

- [Channel workflow v3 / Manager v9](channel-runtime/workflow-v3.md).
- [Package documentation v1](plugin-documents/README.md).

- [Channel Manager v10 conversations](channel-runtime/manager-v10-conversations.md).

- [Channel task model settings v1 / Manager v12](channel-runtime/task-settings-v1.md): scoped creation defaults, exact field/value authorization, and Host model forms.
- [Channel task settings v2](channel-runtime/task-settings-v2.md): runtime-aware defaults, authorization and downgrade behavior.
- [Channel runtime handoff v1](channel-runtime/runtime-handoff-v1.md): explicit runtime changes through a new session, bounded handoff and status feedback.
- [Channel Provider continuation v1](channel-runtime/provider-continuation-v1.md): explicit history-preserving Provider changes with safe binding migration.

- [Channel Manager v13 creation defaults](channel-runtime/manager-v13-creation-defaults.md): a separate sparse Channel overlay of general profile defaults.

- [Agent context v1](agent-context/README.md): current context, threshold observation, and exact-turn control.
- [Channel Manager v14](channel-runtime/manager-v14-continuation.md): continuation defaults form.

- [Logical conversation continuation v1](conversation-continuation/v1.md): cross-provider modes, logical identity, disclosure, scoped source history, and failure fencing (with contract-only Platform entrypoints in [platform conversation continuation v1](platform-capabilities/conversation-continuation-v1.md)).

- [Channel model priority v1](channel-runtime/model-priority-v1.md): ordered, authorized preflight selection for new tasks.
- [Idle Channel model priority v1](channel-runtime/idle-model-priority-v1.md): explicitly authorized linked migration before an existing conversation dispatches a new input.
- [Idle Channel model priority v2](channel-runtime/idle-model-priority-v2.md): explicitly disclosed ordered candidates for one idle linked migration.
- [Group Channel idle model priority v1](channel-runtime/group-idle-priority-v1.md): group-admin rules for same-provider idle selection.
- [Group Channel idle model priority v2](channel-runtime/group-idle-priority-v2.md): administrator-granted group model use with explicit deny protection.
- [Group-scoped linked priority v1](channel-runtime/group-linked-priority-v1.md): bounded group provenance for cross-provider continuation.
