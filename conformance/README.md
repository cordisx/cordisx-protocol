# Conformance

- `node conformance/mesh.mjs` checks the four `mesh/v1` schemas (`mesh-common`, `mesh-membership`, `mesh-desired-state`, `mesh-rpc`), canonical request signing payload determinism, HLC parsing/formatting/ordering/replay-window checks, `MeshNodeSelector` evaluation, `MeshPrincipalAssertion` validation and RBAC matrix, 4-layer config scoping and local-only fence blocking, and Phase 1 RPC envelopes.

- `node conformance/message-envelope.mjs` checks `message-envelope.v1.schema.json`, `@cordisx/message/2 ` wire formatting and parsing, 16,384-code-unit header bounds, prototype-key and unsafe-character rejection, `@cordisx/message/1 ` delegation, `appendEnvelopeContext`, and `redactEnvelopeContext`.

- `node conformance/control-plane.mjs` checks the five `control-plane/v1` domain schemas (`common`, `runtimes`, `tasks`, `providers`, `plugins`), `operationId` bounds, structured error codes, secret-free provider readback, and SSE task event envelopes. Host loopback enforcement and multi-runtime execution require Host integration tests.

- `node conformance/platform-image-submission-attempt.mjs` checks model-feature
  negotiation and the image attempt reference outcomes; it does not establish
  Host transport, runtime delivery, or service acceptance.

- `node conformance/platform-execution-policy.mjs` checks the observed execution policy schema, compatibility with an omitted review identifier, and rejection of malformed policy fields.

- `node conformance/platform-conversation-continuation.mjs` checks the closed Platform continuation shapes, Host-derived actor boundary, Host-issued disclosure digest binding (including mode, category subset, identity, destination label, permission, and source-version invalidation), single-use intents and no automatic retry of `unknown`. It is a reference model, not Host adoption evidence.

- `node conformance/channel-historical-resources.mjs` checks closed resource requests/results and bounded-byte vectors. It also runs from the existing remote-history gate; SDK/source authorization and actual consumption require Host evidence.

- `node conformance/channel-thread-forward.mjs` checks native topic request/receipt shapes; authorization, idempotency and platform effects require Host evidence. It also runs from the existing forwarding gate.

- `node conformance/channel-terminal-intent.mjs` checks the closed terminal intent shape and vectors; Host delivery and recovery require separate integration evidence.

- `node conformance/channel-forward.mjs` checks independent forward request/receipt schemas and vectors; it does not establish live Host/platform adoption.

- `node conformance/channel-outbound-v2.mjs`: frozen v1 rejection, v2 paragraph/mention shapes, capability negotiation and scoped sender-evidence model.
- `node conformance/channel-outbound-v3.mjs`: frozen v1/v2 rejection, safe links/prepared-image structure, standalone inline-code layout, code-language negotiation and runtime v4 acquisition exports.

`node conformance/channel-outbound.mjs` checks the six outbound v1 schemas,
seven content types, bounded bytes preparation, scoped capability reference
model, fallback, idempotency, receipt truthfulness and frozen runtime v1.
It does not establish Host adoption or interoperability.

`permission-deferral-v7.mjs` checks the deferred optional plan and decision
shapes and a narrow exact-plan binding reference. It does not establish Host
adoption, complete manifest validation, or runtime enforcement.

`permission-certified-policy-v8.mjs` checks the v8 plan and decision shapes,
including a non-DOM certified policy, required evidence and v7 rejection. It
does not establish Host-owned trust, revocation fencing or runtime enforcement.

`channel-reply-routing.mjs` checks the explicit reply-policy v2 modes,
readback version, closed fields and frozen v1 predecessors. Host routing,
Agent choice, platform delivery and retry stability require Host evidence.

`current-user.mjs` checks the bounded display-only current-user result schema;
native source, account-switch fencing, subject scope and lifecycle require Host tests.

Start with the [specification topics](../.agents/docs/README.md) and their version
maps to select a contract, then use its schemas, fixtures, and conformance suite.
The [TypeScript index](../types/INDEX.md) maps public imports; [test vectors](../test-vectors/README.md)
describe example coverage. These are protocol checks, separate from Host
interoperability, package publication, and consumer acceptance.

Agent task binding v1: `node conformance/agent-task-binding.mjs` checks required
approval installation, durable binding policy, partial cleanup, late fences,
explicit same-Session recovery and accepted-only runtime ownership. Native
approval decisions and actual page continuation remain Host/consumer evidence.

Agent task v1: `node conformance/agent-task.mjs` validates closed request/result
shapes and a reference model for validation-before-create, pre-submit binding,
concurrent durable idempotency, conflict, partial/uncertain outcomes, restart,
owner isolation, early reports and runtime-only execution observations. This
model does not establish native adapter feasibility or adoption.

Implementation-independent compatibility fixtures and expected outcomes belong here.

The Agent Loop v3/v4 and Conversation Shell v3 entry scripts run scenario
assertions; their adjacent `reference-model.mjs` modules own schema validation
and the version-specific reference state machines. Extension-point control uses
an adjacent `validate-suite.mjs` for semantic validation and keeps vector loading
and mutation assertions in its entry script. These are conformance-only models,
not portable runtime implementations. Keep each version's semantics separate.
The existing entry commands and the extension-point validator export remain
stable. Add scenario coverage in the entry and model behavior in the adjacent
module; do not grow a shared cross-version model or remove assertions to fit a
file-size threshold.

Run `npm run check` for marketplace schema, canonical identity, source import, tuple
uniqueness, deterministic ordering, structured UI schemas, route/outlet path
compatibility, native sidebar menu fail-pending projection, unique identities,
structured app/main page headers, body-only mount boundaries, reference
integrity, body-only page chrome outlet compatibility, structured route-toggle
projection, Platform manifest capabilities/scopes, composite model/session
identity, query-bound pages, declaration fingerprints, host extension-point descriptor
identity, canonical point policy, surface/outlet/page-header authorization
origin, and downgrade behavior.
`node conformance/marketplace-trust-v2.mjs` is the focused internal trust check:
it freezes v1 rejection, validates exact Aiden/TraeX v2 identities and protected
Codebase source and Marketplace evidence, rejects Official permission fields,
models, side effects and expanded scopes, and proves that changed package names,
versions, URLs, digests, evidence, ceilings, feeds, revisions, or fingerprints
cannot reuse certification.
Agent-event conformance additionally covers per-session sequence, stable event
identity, provenance/source consistency, causal ordering, delivery transitions,
snapshot pagination, and rejection of host-specific public fields.
Agent-history conformance covers privacy-bounded historical pages, allowed
version-2 projections, payload-policy clamping, source identity, coverage, and
path/offset/provider leakage rejection.
Agent/Session runtime conformance additively covers create/resume collision
semantics, `AgentId = SessionId`, MessageId-only admission, pending-message
discard, fixed Session snapshots, contiguous replay-to-live delivery,
first-terminal subscription closure, and exact Agent-scoped approval identity.
These checks do not delete or replace AgentLoop v1-v4 conformance.
Agent detail navigation conformance covers exact current Session reference
projection, unique same-owner opaque target validation, stale/ambiguous fences,
and rejection of raw/external detail URLs.
Product-page admission conformance additively covers Host-issued page command
origins, same-Room N=1/2/3 exact target capabilities, one-shot reservation,
frozen Shell-origin rejection, and fresh-Room destination route claim evidence.
The additive v2 round trip further covers Host-derived existing/fresh delivery
completion, partial submission and handler failures that retain the page draft,
and destination claim before adapter completion.
UI extension catalog conformance covers the complete version-2 point
vocabulary, payload-family mapping, independent stability/availability,
generation-fenced surface origin, host-only contextual identity, and
deterministic ordering.
Extension-point status conformance freezes the version-5 three-axis model:
catalog `maturity`, versioned `adapterSupport`, and a separate runtime-context
snapshot. A supported stable point may be `not-mounted` without becoming
unverified; unsupported/unverified points cannot report an active context, and
legacy `availability` or live context fields are rejected from v5 descriptors.
Extension-point control conformance freezes four separate claim,
authorization, Host point-policy, and runtime-selection layers. It covers exact
partial denials, explicit reciprocal mode coexistence, exclusive user/Host
selection, renderer-safe scalar properties, Host-brokered commands,
no-data command acknowledgements, Host-projected scalar events, owner- and
generation-stamped decisions, transitive parent suppression/recovery, retention
of an underlying denial while its descendant is suppressed, and the
legacy structured compose-only downgrade. It rejects DOM/selector/callback
authority, incomplete snapshots, group-level cardinality/decision drift,
registration-order ties, cross-owner principal spoofing, and any legacy
escalation into a new control mode. Host-priority vectors also freeze the
non-empty top-winner rule and the empty native/none fallback, while principal
vectors permit separate explicit and legacy handles for the same owner but
reject handle reuse across either origin.
Icon theme conformance freezes the closed 64-key version-1 semantic catalog,
including distinct trust provenance plus Manager action, content, and agent-turn
control semantics,
`builtin:reicon` default/fallback exact profile/version/generation pins,
principal-derived provider ids, no-geometry complete-coverage proofs, partial
tuple misses, exact request and generation correlation, normalized-command
versus raw-path/SVG boundaries, operation-specific lifecycle outcomes, and
generation-fenced registration, selection, disposal, and rollback. It rejects
stale/late transitions, renderer/framework authority, executable or markup
fields, local/network asset references, and provider identity assertions in
results. Semantic keys carry no user text or raw publisher/source identity, and
complete coverage proves all 1,536 key/variant/state tuples. Alias vectors
reject visually convenient substitution across the normative semantic table.
This is
protocol-only evidence, not Host interoperability evidence.
Manager settings conformance separately covers surface version 4 and catalog
version 3 so the closed version-2/version-3 vocabularies remain unchanged. It
validates structured host headers, ordering/collisions, same-owner route/page
dependencies, pending states, body-only outlet policy, access origin, and
lifecycle cleanup/fallback.
Manager content navigation conformance covers the additive generic subroute
declaration and Host-only renderer-safe projection: route parameters, parent
hierarchy, dynamic record title redaction shape, exact tab route mapping, and
Host-derived breadcrumb/back/history states. It rejects DOM, selectors,
secrets, raw bridges, and plugin-controlled history.
The v3 suite additionally freezes v1/v2 bytes, validates the fixed
Agent-avatar record summary and projection-v2 equality, preserves the summary
through tab selection, and rejects invalid visuals/text, status smuggling, and
duplicate exact Agent-definition detail claims.
The v4 suite freezes all predecessor and reused plugin-config bytes, validates
the Host-only form binding/projection, same-ledger draft commands, missing-only
default convergence and no-overwrite behavior, secret redaction, CAS, and
terminal subscription closure. It rejects callbacks, foreign namespaces,
schema/default divergence, stale generations, and post-disposal updates.
Manager collection conformance covers generic Host-rendered body collections:
stable views, exact title/summary search, Host-owned normalized queries,
source snapshot fences, same-owner routes, unique rows/actions, predecessor
actions, Host text-input argument injection, danger confirmation, closed
results, and lifecycle-safe data with no private renderer handles.
Manager Content navigation v2 conformance preserves the v1 declaration and
projection rules while checking explicit tab-label precedence, absent-label
route-title derivation, the shared identity domain, and rejection of v1 label
smuggling or undeclared tab descriptions.
Manager Settings navigation groups v1 conformance checks the exact Host-owned
group tuple, surface-v9 item references, catalog-v9 payload advertisement,
legacy/unassigned fallback, canonical grouped ordering, and renderer-free
extension-point diagnostics.
Manager Settings navigation runtime provenance conformance distinguishes an
exact surface-v9 Slot option pair from a fully omitted legacy identity, rejects
half-versioned or shape-inferred registration, and validates the additive
projection-v2 provenance/assignment union. Groups v2 conformance adds the exact
five-group order, surface-v11 `external-accounts` acceptance, continued v9
rejection, and projection-v3 v9/v11/legacy provenance and fallback behavior.
Channel runtime conformance covers manifest-v2 compatibility, manifest-v3
service configuration declarations, capability identity/family scopes,
sourced user-only input, complete binding lineage, redacted runtime and config
Manager projections, connection/route integrity, bounded retry ordering, and one
active binding per endpoint/route. It does not claim transport exactly-once
behavior or that a real credentialed adapter exists.
Channel task gateway conformance covers path-free launch requests, absolute
workspace resolution, exact selector/source/generation/revision binding,
Host-issued single-use grants, partial create preservation, complete-session
dispatch correlation, contiguous lifecycle replay, unique terminal turns, and
raw provider payload rejection. It is launcher-private prerequisite evidence,
not renderer availability or a real provider smoke.
Connector service conformance covers versioned descriptors, exact
registration/generation identity, per-command capability matching, opaque
conversation/run handles, structured inbound/outbound messages, contiguous
events, and terminal disposal. It rejects Room, task, UI, model, provider,
workspace, secret, callback, DOM, raw-bridge, and path fields.
Connector client conformance covers public discovery/execute/subscribe
exchanges, Host-issued principal/user authorization, bounded denied and
unavailable outcomes, run-to-conversation binding, registration replacement
and disposal fencing, redacted snapshots, and serialized snapshot replay before
live consumption. It rejects raw bridges and a second connection surface.
Bound Connector client conformance freezes the plugin-visible Host-injected
surface separately from the Host-only principal/user/authorization binding. It
requires exact registration-qualified run bindings, an ordered subscription
page stream with unsubscribe/dispose lifetime, replay through the fixed
snapshot before live pages, and no caller identity construction by plugins.
Agent Avatar conformance freezes trim plus Unicode NFC normalization, UTF-8
byte-length namespace encoding, the fixed unknown seed, closed reference
variants, immutable clone/freeze behavior, explicit and inherited definition
precedence, generated child-identity fallback, and typed unsupported resolution.
It rejects raw URLs, filesystem paths, data/base64 payloads, oversized refs,
non-canonical seeds, and unknown algorithms, schemas, or versions.
Agent Conversation Shell conformance preserves the frozen v1 wire contract and
exercises the explicit v2 successor. V2 checks exact Agent participant identity,
fixed `memberId` to `participantId` mapping, exact active-run/presence triples,
message provenance, reaction and presence state transitions, replacement versus
incremental convergence, and shared AgentLoop v2 details-URL canonicalization.
It rejects percent-encoded unreserved characters, default ports, dot segments,
cross-participant associations, stale updates, callbacks, DOM, and renderer data.
Agent Conversation Shell v4 conformance exercises the additive
Session-compatible successor: exact Session ids and event sequences, optional
structured Agent detail references, Session-scoped approval identity,
self-introduction Session/message correlation, structured-clone safety, and
first-terminal subscription closure. It rejects legacy source strings,
AgentLoop binding/turn/details fields, raw URLs, external project names, and any
byte change to the complete public v3 Shell family.
Agent Conversation Shell v5 conformance preserves the complete v4 public byte
set and exercises the required closed composer shortcut policy. It verifies
Enter versus Shift+Enter, Meta/Ctrl+Enter, IME composition suppression, the
v4-to-v5 `enter` migration default, structured-clone safety, one submit command,
unknown-value/schema rejection, and the inherited Session/subscription fences.
Agent Loop v1 conformance preserves the formal catalog, task binding,
per-client command idempotency, and ordered event behavior. Agent Loop v2
conformance covers the bounded self-contained definition catalog,
field inheritance vocabulary, exact task binding and authorization
correlation, owner-provider durable command replay across client recreation,
provider-private bounded retention, independent multi-binding fan-out,
text/image-reference content, proactive message/approval/lifecycle events,
per-binding-generation replay/live ordering, terminal closure, and the direct
persisted task-details URL returned by every accepted create or explicit bind.
Task-details fixtures freeze the target/scheme allowlist, 2048-character and
canonical-form boundary, two-client/two-binding isolation, atomic generation
replacement, and fail-closed active-provider-association cleanup after provider
replacement, disable, uninstall, binding closure, or client disposal. This
active authority model does not constrain Chatroom's durable history: a closed
run may retain its persisted URL. The fixtures reject unsafe URL syntax,
stale/cross-client/cross-binding access, forged capabilities, missing details
resources, and task body, prompt, CLI, provider trace, route, path, or token
fields. Agent Loop exposes no navigation operation. It is Protocol-only
evidence and does not prove Host/Chatroom wiring or image rendering.
Entities v1 conformance validates editable-source non-self-reference,
byte-framed deterministic digests, exact compilation to AgentDefinition,
relative Markdown and symlink-containment refusal, package path/id agreement,
template create-if-absent behavior, installation/profile visibility, CAS save
shape, structured-clone records/pages, create against the current revision,
resume against the Session-persisted definition after local edit/removal,
inline AgentSetup compatibility, and first-terminal subscription closure.
Plugin configuration conformance covers closed v1 mode compatibility, explicit
v2 live/plugin/service/app restart modes, staged app-restart results, redacted
descriptors, profile/plugin/generation scope, revision-fenced JSON mutations,
last-good ordering, reserved secret roles, owner-bounded namespace renderers,
closed result outcomes, and closed form-presentation metadata: unique field
paths plus Host-owned semantic group, icon, and action hints without DOM or
renderer authority.
Service configuration conformance covers plugin/service ownership, form-safe
schema projection, exact CAS/generation scope, fixed service/app restart
planes, desired-versus-active startup state, CLIProxy composite-provider model
mapping, and complete secret-reference removal from renderer-safe documents.
Platform provider conformance freezes manifest/package v1-v8 bytes and checks
the additive v9 service, Host-stamped registration identity, redacted factory
configuration, unique model mappings, source/generation fences, frozen
operation/method/schema broker policy, and executable first-terminal lifecycle
delivery through unsubscribe, drain, and disposal. It rejects mixed-case
secret, endpoint, URL, host, path, executable, process, environment, transport,
raw-client, and Fleet leakage. This is Protocol-only evidence and does not prove
Host Provider Fleet adoption.
Platform runtime exact-request v13 conformance validates the closed optional
declaration, duplicate-name rejection across static and runtime forms, frozen
package-v12 rejection of manifest v13, package-v13 digest references, exact
read-only activation explanation separation, canonical provider/CWD
materialization for task creation, exact complete-Session materialization for
content/control/turn calls, concrete-scope fingerprint separation, and
fail-closed missing or malformed targets. It does not establish Host adoption
or authorize a call.
Plugin lifecycle conformance covers package/runtime identity, exact and acyclic
dependency graphs, enabled dependency readiness, activation/last-good ordering,
explicit local directory/package/downloaded-tarball input boundaries, separate
runtime-manifest integrity, unsupported-signature and remote-source rejection,
matching permission decisions, minimum apply scope, safe share availability,
and path/secret-free results and snapshots. Normative lifecycle text additionally
fixes staged-registry readiness, whole-closure atomic publish, token-to-complete
activation-tuple fencing, and last-good recovery without exposing private plans.
Plugin generation artifact v1 conformance covers deterministic closed graph
inventory, path and case-fold confinement, module/style/asset relationships,
initial-versus-dynamic style separation, media types, byte/digest readback,
the closed Host shared-module exception, relative specifier resolution, and
late stylesheet completion after generation disposal. It is Protocol evidence,
not proof of one Host build or network request trace.
Plugin Console conformance covers owner/generation isolation, ordered immutable
lines, issuance-bound principal/effective-owner attribution, capture coverage,
variadic Console argument snapshots, zero-touch Host call phases, permission
projection, terminal uniqueness, and the rule that success cannot precede real
Host dispatch.

Permission v4 conformance freezes the complete 25-entry catalog, preserves the
original 22 capabilities as non-DOM, and separates structured rendering from
`ui.host-dom.read` and `ui.host-dom.modify`. It validates canonical root and
closed-operation scope families, structured rationale/security declarations,
four independent Official/Certified states, exact Certified projection
matching, persistent-deny precedence, explicit decisions, exact leases, and
artifact/certification/scope/Host-runtime-module generation/disable/uninstall
invalidation. Bridge vectors reject unknown or cross-root access, widening,
selectors, raw nodes/HTML, script, style/event handlers, and private bridges.
Modify-only conformance additionally proves that an omitted node targets only
the acquired canonical root without granting read access.
Visuals v1 conformance validates the closed light/dark projection, owner-local
provider-id grammar and isolation, detached deep immutability, and rejection of
callable, cyclic, sparse, accessor-backed, non-finite, and non-plain data.

`node conformance/extension-point-visuals.mjs` checks the controlled visual successor schemas and exact scope rejection vectors.

Agent detail navigation [v2](../.agents/docs/agent-detail-navigation/v2.md) adds
`node conformance/agent-detail-navigation-v2.mjs` for closed forms and historical
capability ownership/lifetime behavior; v1 conformance remains unchanged.

`node conformance/navigation-parity.mjs` checks closed Settings/link shapes and revalidation semantics; native navigation and editor parity remain Host integration gates.
`node conformance/manager-self-configuration.mjs` checks owner-derived eligibility, caller and generation revalidation, receiver failure, and no successful stale dispatch; Manager rendering remains a Host integration gate.

Agent task permission v1: `node conformance/agent-task-permission.mjs` checks v12 shape closure, old route coexistence, sticky required-task provenance, Host registration readback, root and child routing, independent exact request/answer policy gates, revocation and late-answer fencing. The reference model is not Host/native adoption evidence.

- `plugin-http.mjs`: connection shape and owner/origin boundaries.
- `agent-loop-control.mjs`: deadline, completion and failed interruption outcomes.

`node conformance/isolated-game-ui.mjs` checks HTML bridge request shapes;
Host/browser tests additionally enforce execution and lifecycle boundaries.
`node conformance/page-v4.mjs` checks closed header image/menu shapes, bounds,
version rejection and duplicate-id semantics; native keyboard and lifecycle
behavior require Host evidence.

- `plugin-http-v2.mjs`: public session partitions reject secrets and caller native identities.

`managed-source.mjs` checks canonical payload bytes, strict binding, expiry and Ed25519 pin separation. Host-owned actual Native identity, provisioning and usage ledger reading require Host evidence.

- `node conformance/local-work-settlement.mjs` checks durable payload version isolation, signatures and exact receipt pins.

`managed-native-provider.mjs` (also run by managed-service conformance) checks closed route capabilities, default membership, canonical ordering, safe window and image-input values, legacy digest compatibility and capability-sensitive digests.
`managed-native-provider-scope.mjs` checks the closed credential-scope shape; actual lease enforcement requires Host and gateway tests.

Startup v1: `node conformance/startup.mjs` checks declaration graph rejection,
frozen-version downgrade, target-only waits, independent readiness/actions,
publication ownership, Node milestones and catalog digest/empty discovery,
awaited base adoption, per-capability prepare, cursor gap/epoch recovery,
terminal subscriptions and independent waiter/lease cancellation. Adjacent
reference models are conformance-only; actual Host scheduling and UI continuity
remain consumer evidence.

`node conformance/startup-instance-configuration.mjs` checks the optional Node
instance-configuration boundary: selected owner/profile, absent defaults, known
secret-policy projection, detached immutable values and one generation snapshot
for apply/prepare. It does not establish Host adoption or account access.

`node conformance/startup-node-config.mjs` checks the package-bound optional Node
Config proof: complete supported projection, unknown nested input/output keys,
existing reserved roles and defaults, async rejection and normalization fencing.
It is a reference fixture, not evidence that the Host consumes the module schema.

Managed-service web entry: `node conformance/managed-service-web-entry.mjs`
checks closed schemas, origin ownership, separate-listener HMAC proofs, cross-owner
and stale-generation denial, pre/post-await lifecycle fences, cancellation,
response limits and dedicated read-only transport. This is a reference contract
model; production Node/broker/renderer composition remains Host evidence.

Authenticated managed console: `node conformance/managed-service-console.mjs`
checks both console declarations, their closed private requests and responses,
and rejection of fields from the other exchange.

`identity-visuals.mjs` verifies the explicit collection-v2 and Channel snapshot-v4
identity branches, their predecessor rejection and bounded image validation.

`channel-exact-request-v16.mjs` checks Channel write markers, predecessor
rejection, concrete permission scopes and the separately digested v16 package.

`plugin-manifest-v17.mjs` checks optional static `contributions` (`activation`,
`managerNavigation`, `routes`), closed enums, strictness, predecessor v16
rejection, and the separately digested v17 package.

- `node conformance/manager-content-navigation-v6.mjs` checks identity/status/count summaries and frozen predecessor documents.

`channel-workflow.mjs` validates execution/readback shapes, frozen policy boundaries, new commands, documentation and Manager v9 exports.

`channel-task-settings.mjs` checks the Manager v12 form successor and serialized model configuration boundary.
It also checks the versioned Provider continuation request/result shapes and explicit history-transfer contract.

- `agent-context.mjs`: current occupancy threshold and epoch vectors, exports and specification coverage.

`node conformance/channel-model-priority.mjs` checks the bounded configuration shape; it does not prove Host adoption.

`node conformance/channel-idle-priority.mjs` checks the idle migration admission and uncertain-effect reference cases; it does not prove Host adoption.

`node conformance/channel-idle-priority-v2.mjs` checks ordered selection among disclosed candidates with current consent; it does not prove Host adoption.

Group idle priority: authority, exact scope and evidence checks passed. checks group admission and probe evidence; it does not prove Host adoption.

Group idle priority v2: admin rule, sender dispatch and explicit denials passed. checks group-scoped use and explicit denials; it does not prove Host adoption.

Group linked priority: provenance and confirmed-delivery scope passed. checks group provenance and confirmed-delivery filtering; it does not prove Host adoption.

`node conformance/channel-card-actions.mjs` checks exact bounded publication,
normalized action pages and success/uncertainty wire shapes. It does not prove
Host adoption, live platform callback permissions or durable event history.
