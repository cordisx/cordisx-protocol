# Test Vectors

- [Mesh v1](mesh.v1.json) covers canonical Ed25519 request signing payloads, HLC ordering, `MeshNodeSelector` evaluation, and valid `mesh/v1` node, membership, desired-state, and reconcile-failure documents.

- [Message envelope v1](message-envelope.v1.json) covers `@cordisx/message/2 ` envelope kinds, exact-length context fencing, `@cordisx/message/1 ` delegation, plain fallback, and fail-closed rejection vectors.

- [Turn files](platform-turn-files.v1.json) and [history activity](platform-history-activity.v1.json) illustrate bounded input and optional task-history metadata.

- `channel-historical-resources.v1.json` contains source-selected resource byte request and ready/chunk result examples; it grants no Host acquisition or platform permission.

- [Whole-thread forwarding v1](channel-thread-forward/v1.json): native topic envelope and real-ID receipt shapes.

- [Channel terminal intent v1](channel-terminal-intent/v1.json): valid and invalid explicit terminal correlation.

- [Channel forward v1](channel-forward/v1.json): bounded single/merge requests and rejected escalation shapes.

- `channel-outbound/v2.json`: ordered native mention plus inline explanation and legacy block examples.

Channel outbound v1 fixtures in `channel-outbound/v1.json` cover all standard
content types and canonical bytes payloads; `conformance/channel-outbound.mjs`
also derives invalid closed-shape and security reference-model cases.

Channel Provider continuation v1 request vectors live in `channel-provider-continuation/valid` and `invalid`; they require explicit history inheritance and contain no credentials.

Deterministic manifest, package identity, signature, grant, activation, and compatibility vectors belong here.

Visuals v1 vectors live in `visuals/valid` and `visuals/invalid`. Neutral status
indicator, badge, and small-chart projections cover both themes, nested opaque
data, owner-local provider ids, same-id isolation across owners, and rejection
of duplicate ids within one owner, unsupported themes, and projection fields
outside the closed data boundary.

Marketplace v1 vectors live in `marketplace/valid`, `marketplace/invalid`, and
`marketplace/feeds`.

Marketplace trust vectors cover the four independent Official/Certified states,
exact artifact binding, revocation, expiry, and manifest self-claims. The
`marketplace-certified-permission-projection` suite additionally proves that
only an active exact Certified record can produce the Host-owned permission
eligibility input, with all trust and review fields covered by its fingerprint;
Official and permission allowlists are forbidden from that projection.
The focused v2 conformance additionally covers the exact Aiden and TraeX
`@byted` package/version/download/digest identities, source commit/MR/merge
evidence, the internal Codebase Marketplace evidence allowlist,
authority-version pairing, and the exact controlled-rendering eligibility
ceiling. Its invalid vectors reject `models.read` and any expanded render scope.

Structured UI v1 suites live in `ui/valid` and `ui/invalid` and cover commands,
surface entries, distinct native sidebar menu points, routes, pages, host
outlets, structured app/main page headers, body-only mount boundaries, and
semantic reference rules. The suites also cover route-v2/page-v3 localized
product metadata, legacy compatibility, and closed-schema rejection when the
required description is absent or replaced with raw display text.

Platform v1 manifests live in `platform/valid` and `platform/invalid` and cover
capability declarations, required reasons, closed scopes, structured session
authority, and unique names. `platform/model-pages` and
`platform/session-pages` cover provider-aware identities, equal provider-local
ids, query binding, model/session provider consistency, and duplicate complete
reference rejection.

Platform runtime exact-request v13 vectors cover its closed optional manifest
marker, package-v13 reference boundary, static/runtime duplicate rejection,
separate non-authorizing activation explanations, canonical Host-derived exact
provider/CWD and Session scopes, scope-fingerprint separation, and missing or
malformed target failure.

Platform provider v1 vectors live in `platform-provider/valid` and
`platform-provider/invalid`. They cover manifest/package v9, fixed Host-owned
configuration declarations, source/generation-bound registration projections,
composite model mapping, first-terminal lifecycle behavior, and rejection of
duplicate ids, mixed-case secret/network/filesystem/process fields,
transport/client/Fleet handles, unbound broker methods and events, schema drift,
foreign configuration schemas, dynamic application modes, event delivery after
unsubscribe, disposal before drain, duplicate terminal events, and late
completion.

Extension-point management v1 suites live in `extension-points/valid` and
`extension-points/invalid` and cover host descriptors, cross-family identity,
canonical plugin/point policy, compatible default access, surface command
origin, and outlet route/page plus page-header command enforcement phases.

Extension-point control v1 suites live in `extension-point-control/valid` and
`extension-point-control/invalid`. They cover controlled reasoning properties
and commands, user-switchable exclusive renderers, explicit overlay/proxy
stacking, point/mode-specific authorization, Host-stamped candidate inventory,
nested ownership suppression and recovery without losing an underlying denial,
and rejection of free DOM,
selectors, callbacks, sensitive projections, forged selections/events, implicit
coexistence, incomplete candidate/point inventories, group-level cardinality or
decision drift, cross-owner principal stamps, unstable legacy order, arbitrary
command results, eligible host-priority native/none drift, cross-origin handle
reuse, and legacy authority escalation. The nested valid suite includes
simultaneous explicit and legacy claims for one source/plugin owner.

Icon theme v1 vectors live in `icon-theme/valid` and `icon-theme/invalid`.
They cover Reicon default/fallback exact profile/version/generation pins,
no-raw-data complete-coverage proof, plugin-principal-bound namespaces,
partial exact key/variant/state tuples, request/generation correlation,
normalized fill/stroke geometry, lifecycle outcome combinations, stale/late
generation rejection, exact disposal and rollback, and rejection of components,
DOM, raw SVG/HTML, style, URLs, selectors, callbacks, `foreignObject`, local
paths, open semantic keys, coverage drift, and provider identity impersonation.
The trust fixtures keep certified third-party provenance distinct from official
first-party provenance, reject control/status aliases and user text or raw
source identity in resolution requests, and reject stale catalog coverage
proofs while retaining selection, fallback, and rollback fences.
Manager semantic fixtures cover all thirteen additive keys, the existing
variant/state model, and `action.favorite` plus `selected`. Negative cases
reject every normative alias boundary, both acknowledgements/contributions swap
directions, `action.favorite-active`, omitted 13-key coverage, the prior digest,
accessibility text, and raw publisher identity. Existing trust, selection,
fallback, rollback, and Connector suites remain part of `npm run check`.

Agent-event v1 suites live in `agent-events/valid` and `agent-events/invalid`.
The complete valid page is the stacked-consumer fixture for event identity,
message delivery, chunk boundaries, paging, provenance, and causal parents.

Agent-event v2 suites live in `agent-events-v2/valid` and
`agent-events-v2/invalid`; delivery snapshot suites live in
`agent-delivery/valid` and `agent-delivery/invalid`. They cover stable delivery
ids, owner/generation fencing, cancellable boundaries, terminal idempotence,
and successful pre-step/prompt contribution lifecycle.

Agent-history v1 suites live in `agent-history/valid` and
`agent-history/invalid`. They cover bounded historical pages, privacy/source
invariants, payload policy, and rejection of unprovable CordisX lifecycle
events.

UI extension catalog suites live in `ui-extension-catalog/valid` and
`ui-extension-catalog/invalid`. They cover every version-2 surface/outlet id,
payload-family mapping, semantic composer anchors, availability, surface route
origin, generation fencing, and host-only contextual identity.

Extension-point status suites live in `extension-point-status/valid` and
`extension-point-status/invalid`. They cover catalog-v5 maturity/support,
separate runtime `active`/`inactive`/`not-mounted` context, supported points in
an absent page context, truly unverified anchors, reserved unsupported points,
and closed-schema rejection of the legacy conflated availability field.

Manager settings suites live in `manager-settings-tabs/valid` and
`manager-settings-tabs/invalid`. They cover the surface-v4/catalog-v3 version
boundary, host-only tab headers, deterministic built-in merge, same-owner
route/page wiring, pending dependencies, body-only content, authorization
origin, and lifecycle cleanup/fallback.

Top-level Manager navigation suites live in
`manager-settings-navigation/valid` and
`manager-settings-navigation/invalid`. They cover the closed surface-v5/
catalog-v4 boundary, content-tab compatibility naming, required page-v3 Host
icons and free-header rejection, fixed core groups, deterministic order/owner/id ties,
same-owner route-v2/page-v3 wiring, pending dependencies, standard page
chrome, generation-fenced origins, close/reopen selection, and cleanup to the
Host Settings fallback.

Manager Settings visual grouping suites live in
`manager-settings-navigation-groups/valid` and
`manager-settings-navigation-groups/invalid`. They cover the exact Host catalog,
surface-v9 references, catalog-v9 payload family, legacy/unassigned `other`
fallback, canonical ordering, and Host-generated extension-point diagnostics.
Runtime provenance vectors live in
`manager-settings-navigation-provenance/valid` and
`manager-settings-navigation-provenance/invalid`. They cover exact paired
surface-v9 options, legacy-unversioned calls, and projection-v2 assignments.

Generic Manager content navigation suites live in
`manager-content-navigation/valid` and
`manager-content-navigation/invalid`. They cover same-owner subroute and
parameter references, standard Manager content pages, parent hierarchy,
dynamic renderer-safe record titles, Host-derived breadcrumbs/back/history,
tab route mapping, and rejection of DOM, selectors, secrets, raw bridges, and
plugin-owned history.

Generic Manager collection suites live in `manager-collection/valid` and
`manager-collection/invalid`. They cover stable views, exact Host search
fields/normalization, query/snapshot fencing, same-owner row routes, unique
row/action identities, danger confirmation, text-input argument injection,
closed action results, and rejection of private renderer or business payloads.

Manager Content navigation v2 suites live in
`manager-content-navigation-v2/valid` and `manager-content-navigation-v2/invalid`.
They cover explicit localized tab-label precedence, v1-compatible route-title
derivation when absent, unchanged projection v1, and rejection of label
smuggling into v1 or an unversioned tab description.

Channel runtime suites live in `channel-runtime/valid` and
`channel-runtime/invalid`. They cover manifest-v2 compatibility and manifest-v3
explicit service configuration, complete Channel and Platform identities,
sourced user-only input, binding lineage, launcher-only secret references,
redacted Manager descriptors, route/connection integrity, retry ordering,
active binding uniqueness, and safe package entry resolution.

Channel task gateway suites live in `channel-task-gateway/valid` and
`channel-task-gateway/invalid`. They cover Host-only alias resolution and
single-use authorization, complete model/session correlation, created-session
retention on initial-turn failure, replayable lifecycle ordering, one terminal
event per turn, and rejection of relative cwd, stale authority, session drift,
sequence gaps, and raw app-server payloads.

Connector service suites live in `connector-service/valid` and
`connector-service/invalid`. They cover versioned descriptors, exact
registration/generation identity, create versus continue handles, capability
matching, structured message direction, disposal terminality, and rejection of
Room, raw bridge, and cross-registration data.

Connector client suites live in `connector-client/valid` and
`connector-client/invalid`. They cover Host-issued caller principal/user
authorization, typed accepted/denied/unavailable results, run-to-conversation
binding, stale/replaced/disposed registration rejection, redacted discovery,
and serialized snapshot replay before live events.

Bound Connector client suites live in `connector-bound-client/valid` and
`connector-bound-client/invalid`. They cover the exact injected
discover/execute/subscribe/dispose surface, Host-only binding issuance,
registration-qualified run bindings, non-empty replay, serialized replay/live
ordering, disposal terminality, and the absence of caller, bridge, or second
connection fields.

Agent Avatar v1 suites live in `agent-avatar/valid` and
`agent-avatar/invalid`. Golden vectors cover ASCII and Unicode canonical seeds,
the fixed unknown identity, stability across container/execution contexts and
renames/revisions, explicit and inherited definition precedence, child-identity
fallback, immutable detached refs, and typed platform unsupported results.
The RC compatibility vector also freezes the observed normalization and hash
outputs for exact `@oneworks/avatar@1.0.0-rc.8` while proving that neither
OneWorks implementation package is a Protocol production or peer dependency.
Negative vectors reject raw URLs and paths, data/base64 payloads, unqualified
or oversized refs, byte-length/NFC drift, and unsupported schema versions.

Agent Loop v1 compatibility suites remain in `agent-loop/valid` and
`agent-loop/invalid`; their formal files and per-client idempotency behavior are
unchanged. Agent Loop v2 suites live in `agent-loop-v2/valid` and
`agent-loop-v2/invalid`. They cover self-contained Agent-definition ancestry,
exact field inheritance,
opaque active task bindings, create-or-bind/send authorization reuse, ordered
text/image-reference content, proactive message/approval/lifecycle events,
owner-provider durable command replay across bound-client recreation,
executed/replayed/reconciled delivery, independent multi-binding subscriptions,
snapshot replay before live pages, terminal binding closure, and direct
persisted task-details URLs for accepted create and explicit bind results. URL
goldens freeze host `app:` versus external `https:`/`codex:`/`claude:` targets,
canonical form, and exact length boundaries. Lifecycle vectors cover atomic
generation replacement, binding/client isolation, missing details resources,
and active-provider-association cleanup after provider replacement, disable,
uninstall, closure, and dispose. This does not require durable Chatroom history
to remove a closed run's persisted URL. They reject missing/cyclic/unused
definitions, Room fields, image or
unsafe task-details URLs, closed/stale/cross-binding attempts, forged capability
use, authorization drift, command-id reuse with a different command, provider
affinity/generation drift, provider-private bounded retention, expired recovery,
operation-incompatible authorization, orphan
approval resolutions, and late events. No vector introduces a navigation API.

Channel Manager v2 vectors additionally cover strict snapshot/request/result
identity, profile and Host-generation fencing, operation-to-exact-target
matching, stale-operation suppression, account-scoped safe-log pages, opaque
expiring export handles, and adapter-neutral inbound intents preserved through
the sourced gateway boundary. They deliberately reject unknown raw payload
fields and do not carry credentials, local paths, callback bodies, or direct
adapter objects.

Manager operation and safe-log vectors also supply the required current v2
snapshot plus Host-private issued-token context. The snapshot root, account,
and binding `availableOperations` are the operation authorization source; a
known token cannot grant an unavailable action. Snapshot tokens are not issued
authority: the Host-private registry alone proves each exact target identity,
kind, profile, Host generation, expiry, and (for a binding) current revision.
Its `authorizedAt` is Host-authoritative request-received time, never a
renderer or snapshot time. It is never a renderer-safe wire field. Log-page vectors bind every page to the originating
`logs.query` request and reject request-id, expected-revision, snapshot-revision,
or target drift. Every invalid Channel Manager vector also asserts its intended
rejection message, so a newly-required context field cannot mask its original
authorization, CAS, identity, or safe-log fence.

Plugin lifecycle suites live in `plugin-lifecycle/valid` and
`plugin-lifecycle/invalid`. They cover the frozen embedded package v1 plus
separate-runtime-manifest package v2, all three explicit-local source forms,
fake signature and remote source rejection, exact dependency graphs and
cycles, activation ordering, permission plans, reload scope, redacted runtime
snapshots, and canonical-only share availability.

Plugin generation artifact suites live in
`plugin-generation-artifact/valid` and
`plugin-generation-artifact/invalid`. They cover a multi-module ESM graph and
the compatible one-module form, initial-versus-dynamic styles, shared chunks,
static assets, closed Host imports, missing references, unreachable files,
case-fold collisions, external paths, and extension/media-type agreement.

Plugin Console v1 suites live in `plugin-console/valid` and
`plugin-console/invalid`. They cover zero-touch Host call instrumentation,
permission correlation, dispatch-before-success, one terminal per correlation,
owner/generation fencing, owner-scoped plugin console messages, variadic native
Console arguments, format placeholders, and safely inspectable value snapshots.

Permission v4 vectors live in `platform/permissions-v4/valid` and
`platform/permissions-v4/invalid`. They cover manifest v5, the Host root
catalog, bound opaque-handle requests/results, closed read and modify
operations, single-capability-family leases, bounded/redacted projections,
owner-local commands, structured Host-owned children, and modify-only exact-root
requests that neither acquire read authority nor mint a node reference.
Negative vectors cover unknown operations/roots, cross-root and scope widening,
selectors, raw nodes/HTML, style/event handlers, scripts, private bridges,
Official/Certified self-claims, persistent denial, exact artifact/certification
expiry/revision/digest changes, stale generations/handles, disable, and
uninstall.

[Controlled visuals](extension-point-visuals/cases.json) cover semantic action snapshots, confined renderer references and interaction scope rejection.

Managed source signing vectors are in [conformance/managed-source.mjs](../conformance/managed-source.mjs).

Local wallet signed payload vectors: [local-wallet.v1.json](local-wallet.v1.json), exercised by `conformance/local-wallet.mjs`.

- `local-work-settlement.v1.json` covers the closed durable signed snapshot and forbidden caller fields.

`managed-native-provider-catalog.v1.json` contains legacy, reasoning, context-window and image-input route digest vectors.

[Startup v1](startup.v1.json) contains a multiple-provider/non-provider manifest,
pre-binding authentication-required snapshot and fenced Node milestone report.
The startup conformance suite mutates these for graph/ownership rejection,
known-empty catalog, generation, scope and subscription recovery cases.

[Startup catalog digest v1](startup-catalog.v1.json) fixes empty, nonempty and
reordered UTF-8 model alias inputs with canonical JSON and SHA-256 results.

[Managed-service web entry v1](managed-service-web-entry.v1.json) fixes the
challenge/origin/instance HMAC transcript and expected proof using a public test
key. No production key or account material is present.

`identity-visuals/avatar.json` is a credential-free RGBA PNG used by the
collection-v2 and Channel Manager identity successor conformance.

Logical conversation continuation v1 request vectors are in `conversation-continuation/valid` and `invalid`; requests carry no credentials or caller-supplied actor authority.
