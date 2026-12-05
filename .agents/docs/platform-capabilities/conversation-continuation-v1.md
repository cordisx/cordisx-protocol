# Platform conversation continuation v1

Status: protocol contract only. This page does not establish that any Host
implements it. A Host that omits `tasks.continuation` cannot continue a
conversation across providers, and a consumer must treat that absence as
meaning the capability is unavailable.

This additive Platform surface exposes the explicit
[logical continuation v1](../conversation-continuation/v1.md) modes `linked` and
`fork` to a plugin, reusing their semantics and their relation, source,
history, and `unknown` rules unchanged. `fresh` is not offered because it
creates a session without source history. Copying
earlier text into a new task is never described as, or
substituted for, a continuation.

## Surface

`tasks.continuation` is optional and has three methods:

- `preview({ source, target, mode })` is read-only. It returns one disclosure.
- `start(request)` performs at most one native effect for one `operationId`.
- `reconcile({ operationId })` is read-only. It never reissues a native effect or
  a business turn.

All three use the complete Platform identities `(providerId, remoteSessionId)`
for the source and `(providerId, modelId)` for the target. No identity is
inferred from a display name, an opaque Host or provider ID, or a runtime label.
A destination runtime and service come from the explicit
[runtime catalog](runtime-catalog-v1.md); the target model reference is the
routing identity.

## Actor and authority derive from the Host

The requests carry no actor, principal, account, tenant, profile, Host, app,
Channel user, Channel binding, conversation, or consent field, and the schemas
reject them. The Host derives the actor from the authenticated plugin identity
and its Host-owned current-user context. It maps the Platform source to the
frozen `ContinuationSessionRefV1` itself. A plugin cannot forge, borrow, or
widen another actor's authority. In particular it must not call a Channel
runtime-switch path, because that path requires a real Channel user, binding,
and conversation that a Platform caller does not have.

The existing request authority still applies. The Host evaluates a concrete
scope that names the exact source session and exact target model for each call.
A grant for another action, session, or model, such as an idle model change,
does not authorize continuation. A Host must keep continuation distinguishable
in its policy and authorization text. This contract adds no manifest wire. A Host
that cannot make that distinction does not advertise `tasks.continuation`. Any
existing deny, approval, security, or execution policy remains authoritative.

The Host preserves the source session, its work directory, and its execution
and permission settings. It never raises the destination above them. A
destination with unknown or unsupported configuration is rejected before any
effect.

## Disclosure, then one bound request

`preview` returns a disclosure. It names the exact source, target, runtime and
service, the logical conversation and expected revision, the history that may be
shared, and what is omitted. For `linked`, `historyCategories` lists only the
categories that can be shared on demand. For `fork`, `inheritsHistory: true`
states that inherited history can be sent to the destination. `omitted` lists
attachments, raw or encrypted reasoning, unsupported material, and anything not
authorized. `handoff` is always `none` in this version, so no checkpoint or
summary is generated or implied. `targetProviderMayReceive` is always `true`:
shared history the destination reads or inherits can reach its model provider.

`disclosureDigest` is a lowercase SHA-256 hex string **issued and verified by the Host**
using Host-private state or keying material. A client-computable digest over
public payload fields is **never** accepted as authorization or a substitute for
Host verification. The Host binds `disclosureDigest` to every other field in the
disclosure (`source`, `target`, `destination` runtime/service IDs and labels,
`logicalConversationId`, `expectedRevision`, `mode`, the disclosed history scope
`historyCategories` or `inheritsHistory`, `omitted`, `handoff: 'none'`, and
`targetProviderMayReceive: true`) together with the Host-derived `actor`,
resolved native source/target state, current source version and configuration
evidence, and current permission/grant state.

On `start`, the Host verifies that the submitted `disclosureDigest` matches a
currently valid Host-issued disclosure for that caller and request:

- `request.mode` MUST equal the disclosed `mode`; a digest issued for `linked`
  cannot authorize `fork`, or vice versa.
- For `linked`, `request.historyCategories` MUST be a non-empty subset of the
  disclosed `historyCategories` bound to that exact digest; a new `operationId`
  MUST NOT reuse a narrower disclosure digest (for example, `user-text`-only) to
  request excluded categories such as `tool`.
- A changed `sourceVersion`, requester identity (`actor`), `source`, `target`,
  `destination` runtime/service IDs or labels, `logicalConversationId`,
  `expectedRevision`, history scope, permission/grant policy, or source
  configuration invalidates the digest and fails closed with no native effect.

No unlisted category, attachment, or checkpoint is authorized. A Host may
present the disclosure however its own surface requires. This contract does not
add a confirmation flow, and it does not assert that any Host has displayed or
implemented one.

A read grant for the preview does not authorize disclosure to the destination. When the Host presents a review, the decision binds the requesting actor, source, target runtime and model service, model, selected categories, optional settings, and disclosure digest. A linked history read checks the authorized source and categories against the final receiver on every hop. The Host rejects a read if the permission expires or the source version changes while preparing the response. A durable receipt identifies the outcome of the operation, but it does not restore expired access to source content.

## Committed continuation events

An authorized session read may include `continuationEvents`, validated against the [event schema](../../../schemas/platform-continuation-events.v1.schema.json). The Host matches the committed operation and relation to the exact session, originating application source, and profile. The same application source can display this metadata after an update. An event grants no authority to submit, resume a conversation, redeem a receipt, or read source content.

Each event records the operation ID, direction, transfer mode, and Host commit time. The Host includes the peer’s complete session reference only when its identity is already visible to the currently authorized application. An outgoing event omits the target model when the peer is hidden. An incoming event may name its own target model. Opening the peer requires separate authorization. Historical model names or titles can remain unknown.

The page contains the most recent 64 events in chronological order. `truncated` indicates that the Host omitted older events. A Host without this capability can omit the field. Only committed transfers produce events. A committed transfer remains in history if the first destination turn fails.

## Reasoning effort

A caller can request a reasoning effort through the optional `settings` field of `preview` and `start`. The object takes the `contract`, `schemaVersion` and `reasoningEffort` fields from creation settings v1. The Host verifies the choice against the destination model's advertised options before creating a session and binds it to the disclosure digest. Changing or omitting the requested effort invalidates that disclosure. The caller retains the draft until the destination confirms the choice.

The Host returns `settingsStatus: "applied"` only after the destination runtime confirms the requested effort. Replay and reconciliation return the committed receipt. If creation may have occurred and the effort cannot be verified, the result stays `unknown`. Omitting `settings` preserves the original request and receipt shapes.

## Single-use intent and unknown outcomes

Before a native creation or fork the Host persists one exact, single-use intent
keyed by `operationId`. It binds the actor it derived, the full request, the
disclosure digest, and the source revision. It rejects concurrent work on the
same source, a stale revision, active or unresolved source work, and a revoked
policy. Replaying the same request from the same actor returns the recorded
state. The same `operationId` with a different request or actor returns
`rejected` with `OPERATION_ID_CONFLICT`. A replay never repeats a native effect.

Results are closed:

- `pending`: no destination or code.
- `applied`: the exact destination Platform session. The Host has confirmed the
  destination is distinct from the source and has verified provider, model,
  work directory, execution, approval, and permission settings.
- `rejected`: a stable code, no destination. No native effect occurred.
- `unknown`: no code. A destination appears only when the Host has verified one.

A timeout, disconnect, or unconfirmed native effect is `unknown`. It is never
retried automatically and never converted to success. `reconcile` may inspect a
known destination read-only. A missing or ambiguous destination stays `unknown`
and is not guessed or deleted. The Host retains an unresolved intent across
restart and downgrade. Relation and binding commit follow the frozen
continuation lifecycle, so only the proven scope changes.

A read-only lookup can arrive while the original start is still waiting to reserve its operation ID. If the Host finds no durable entry for this actor, it returns `unknown` without a destination. This result authorizes neither a retry nor the disclosure of another actor’s entry. A `rejected` receipt requires evidence that the operation had no native effect.

## Compatibility

The documents are additive and their schemas are closed:

- [`platform-continuation-preview-request.v1`](../../../schemas/platform-continuation-preview-request.v1.schema.json)
- [`platform-continuation-disclosure.v1`](../../../schemas/platform-continuation-disclosure.v1.schema.json)
- [`platform-continuation-request.v1`](../../../schemas/platform-continuation-request.v1.schema.json)
- [`platform-continuation-result.v1`](../../../schemas/platform-continuation-result.v1.schema.json)

Types are exported as `platform-conversation-continuation/v1`. Frozen
`conversation-continuation/v1` types, schemas, and behavior are unchanged.
Conformance checks shapes and a small reference model, not Host adoption, a
provider's ability to continue, or inference success. An older Host omits the
service, and a consumer must keep its draft and report unavailability rather
than creating a new task with copied text.
