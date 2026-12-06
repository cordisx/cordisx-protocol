# Managed Service V1

Status: normative additive v1 contract. Public renderer import:
`@cordisx/protocol/managed-service-ui/v1`. Host runtime declarations use
`@cordisx/protocol/managed-service-runtime/v1`.

Managed-service handles expose owner-bound, renderer-safe projections and
explicit authentication controls without exposing credentials, raw process
handles, unrestricted endpoints, or the Host registrar.

## Explicit logout

`ManagedServiceV1.logout(request)` is the preferred logout entrypoint. Its
request is `cordisx.managed-service-logout-request/v1`, carries the exact
`ManagedServiceV1.binding`, fences the projection with `expectedSequence`, and
has the literal action `logout`.

The Host MUST accept logout only for a fresh `explicit-click` gesture produced
by the invoking owner page. A timestamp alone does not prove a gesture. Startup,
reload, background effects, scheduled work, automatic retries, and synthetic
events MUST NOT initiate logout. The Host MUST reject a stale sequence, stale
generation, replaced binding, or cross-owner binding without invoking the
managed service.

An accepted `cordisx.managed-service-logout-result/v1` reports
`stateAt: "logged-out"` and the resulting projection sequence. Denied, failed,
and unavailable results return a bounded managed-service error and do not claim
a state transition.

For CLI authentication definitions, `authentication.logout` is optional. A
successful CLI logout exit maps to the existing backend outcome
`authentication-required`; the renderer-facing accepted result maps that
completed transition to `logged-out`. When no logout action is declared, the
Host reports `capabilities.logout: false` and returns an unavailable logout
result without attempting login, refresh, process restart, or credential
mutation.

## Compatibility

Existing login consumers and documents remain valid. The existing
`authenticate(ManagedServiceLoginRequestV1)` surface, literal `action: "login"`,
and its accepted v1 wire shape remain unchanged. New consumers use the distinct
logout request, result, and method so login and logout cannot be confused by
names or result semantics.

Older definitions that omit `authentication.logout` remain valid. The runtime
registration control continues to accept `login`, `logout`, and `refresh`; this
Protocol contract does not establish Host adoption or authorize a renderer to
call the Node-side registration handle.

## Independent account reads

For CLIProxyAPI services, a Host MAY expose `ManagedServiceV1.readAccounts()`
without exposing `accountControl`. The result uses the existing
`cordisx.managed-service-cli-proxy-accounts/v1` projection and the exact service
binding, profile and generation. A Host MUST validate that projection and MUST
NOT expose credentials, authentication files, tokens or raw endpoints. The read
MUST NOT start authentication, change an account, or grant authority to toggle
an account or manage OAuth sessions. If the owner or binding is no longer
current, the read is unavailable.

The existing identity type permits an optional HTTPS source. The common v1
schema now accepts that field, matching the type and owner binding, while
rejecting sources with authority credentials. Older validators that omit this
field may reject source-bound projections; consumers must not discard source
identity merely to make those validators accept a different binding.

Consumers SHOULD prefer `readAccounts()` when it exists, otherwise use
`accountControl.readAccounts()` when the full control surface exists. Older Hosts
may omit the independent read. A returned revision is an opaque equality fence;
it need not increase between observations. This capability does not prove that
a Host has synchronized account mutations across clients.

## Independent account toggles and observation

A Host MAY expose `ManagedServiceV1.toggleAccount()` without granting the full
`accountControl` surface or OAuth authority. The method uses the existing v1
toggle request and result. The Host MUST bind it to the current service owner,
require the declared user gesture, check the exact account and expected opaque
revision, and verify the requested state against a fresh owner readback before
reporting acceptance. It MUST coordinate all affected service consumers and
admitted renderers; an unconfirmed change MUST NOT be reported as successful or
automatically replayed. A Host that cannot establish those conditions omits the
method. Older Hosts may expose only `accountControl.toggleAccount()`.

A Host MAY expose `observeAccounts(observer)` for the same binding. It returns
a disposer and delivers validated, owner-confirmed account projections without
credentials. Consumers retaining an account view SHOULD register an observer
when available and dispose it with that view. The Host MUST await currently
registered observers during a coordinated toggle and treat a failed or lost
acknowledgement as an unconfirmed result. Observations do not grant write
authority, and a revision is an equality fence rather than a counter.

An owner-side Node UI source MAY supply `prepareAccountToggle(request)` with
the exact declared service operations, safe request values and invocation
limits needed for the toggle and its account readback. Preparing a plan MUST
be side-effect free and MUST NOT invoke the service or include credentials.
The Host MUST validate and bind the plan to the active plugin and service
generation, keep it private from renderers, and enforce its exact values and
limits while other service consumers are reserved. A missing or invalid plan
does not grant a toggle. This plan does not replace user authorization or the
owner readback and renderer acknowledgements above.

## Managed native provider reasoning capabilities

`ManagedNativeProviderRouteV1.reasoningCapabilities` optionally carries the
exact route's discovered effort choices and optional default. The serialized
catalog shape is [managed-native-provider-catalog.v1](../../../schemas/managed-native-provider-catalog.v1.schema.json).
Missing, empty, or malformed discovery metadata means unknown; providers MUST
NOT infer choices from a model name, another provider, or support for reasoning
output alone. An explicit single effort describes a fixed choice.

`efforts` MUST contain distinct values ordered as `none`, `minimal`, `low`,
`medium`, `high`, `xhigh`, `max`, `ultra`; the optional default MUST be a member.
Hosts MUST validate the capability before publication and retain it with the
route through safe model-catalog projection. This display metadata grants no
endpoint, credential, authentication, process, or request authority.
When a route can select from multiple upstreams, a provider MUST declare efforts only
when it can determine the exact supported efforts for every eligible upstream,
and then only their intersection. It MUST NOT infer a default from an ordered
list or from a generic provider default. An unavailable, ambiguous, malformed,
or empty intersection is treated as unknown and MUST be omitted. These declarations
come from discovery and do not constitute evidence that each upstream has been
independently tested.

## Managed native provider context windows

`ManagedNativeProviderRouteV1.contextWindow` optionally declares the number of
tokens in the route's discovered context window or a user-configured limit. It MUST be a positive safe
integer, at most `9007199254740991`. Omission means unknown, never 128000 or
any other implicit limit. An invalid or ambiguous discovery value MUST NOT be
published as known. When a route can select from multiple eligible upstreams under
the same credential scope, the provider MAY publish their minimum only when
every candidate has a valid known window; otherwise it MUST omit the value.
This limit is a source declaration, not a guarantee that the upstream has been
tested. Hosts MUST preserve the unknown state and MUST NOT present a fallback
as a discovered or verified route limit. A Host unable to express unknown to
its native catalog MUST expose that limitation instead of assigning a guessed
limit as if it were known.

The optional registration handle property
`nativeProviderCapabilities.contextWindow` serves as the Host's positive capability
signal. It is available on both the result of `managedServices.register()` and
the registration passed to progressive startup preparation. A provider MUST
send `contextWindow` only if that property is exactly `true`; absence means the
Host might reject the closed catalog route shape. When unavailable, the provider
may publish a legacy route without the field, but the route's window remains
unknown to the Host. Neither the signal nor the metadata grants any new
endpoint, authentication or execution authority.

Catalog digests are SHA-256 over UTF-8 JSON without whitespace of
`[generation, defaultAlias, canonicalRoutes]`. Routes sort by UTF-8 byte order
of JSON `[alias, gatewayModelId]`. Each canonical route is
`[alias, gatewayModelId]` when both metadata fields are omitted, preserving the
existing digest. With reasoning metadata but no window it is
`[alias, gatewayModelId, reasoningCapabilities]`; with a window it is
`[alias, gatewayModelId, reasoningCapabilitiesOrNull, contextWindow]`, where
`null` is used only as a tuple placeholder when reasoning metadata is absent.
The reasoning object writes `efforts` first and optional `defaultEffort` second.
Changing either metadata field therefore changes the catalog digest.
[Digest vectors](../../../test-vectors/managed-native-provider-catalog.v1.json)
cover the legacy and metadata forms.

This additive field retains existing catalogs. Older Hosts may reject routes
containing the new field; consumers requiring reasoning choices MUST use an
implementing Host. A compatibility fallback may publish an unchanged legacy
route with metadata omitted, but MUST keep the choices unknown instead of
claiming the new capability survived. Publication and native interoperability
remain separate from Protocol conformance.

## Managed native provider image inputs

`ManagedNativeProviderRouteV1.supportsImageInput` is an optional boolean for
the exact published gateway route. Omission indicates that support is unknown. A provider may
declare `true` only when the route can carry image input across every eligible
upstream; `false` indicates that image input is unavailable. Conflicting or incomplete
upstream information remains unknown. When route capabilities change, the
provider MUST update the catalog generation and digest, and MUST retire the old
publication before serving the changed routes.

The provider MUST include this field only when the registration handle's
`nativeProviderCapabilities.supportsImageInput` is exactly `true`. Older Hosts
may reject the field; when the signal is absent, omit it and treat support as
unknown. Older publications and their digests remain unchanged. This signal and
metadata grant no endpoint, credential, authentication or execution authority;
the Host retains its existing service binding, permissions and lease checks.
The declaration is the admitted provider's claim, not proof of an upstream
identity or a guarantee of future availability.

When the image field is present, its canonical route tuple is
`[alias, gatewayModelId, reasoningCapabilitiesOrNull, contextWindowOrNull, supportsImageInput]`.
The `null` values are tuple placeholders only. Routes without this field use
the preceding legacy tuple forms unchanged. The value `false` is distinct from
omission and from `true`; changing or removing it changes the digest.

## Managed native provider credential scope

A provider MAY add `credentialScope` to a publication only when
`nativeProviderCapabilities.credentialScopeLease` is exactly `true`. An absent
signal means that the provider MUST omit it. An absent scope means that the Host
has no evidence to resume the publication's conversations across a service
restart. Older publication shapes and behavior remain unchanged.

The [scope](../../../schemas/managed-native-provider-credential-scope.v1.schema.json)
is a non-secret, random 256-bit canonical unpadded base64url revision prefixed `scope_`, and the
`path-v1` request-binding scheme. It covers every route, credential, account,
gateway instance and routing permission in the publication. The provider may
use one snapshot for multiple accounts, but MUST rotate the entire revision
when any covered binding changes. The provider MUST verify the active bindings
before publishing and MUST revoke the previous scope before switching credentials,
permissions or route mappings. A revision MUST NOT be reused, including after
an A-to-B-to-A change. If continuity cannot be verified, it MUST be omitted.
The value is not an authorization credential or an independently verified
account identity and MUST NOT contain account names, keys or other private data.

For `path-v1` the Host appends `/.cordisx-scope/<revision>` to the declared
composition origin path; the plugin cannot supply another URL or path. Existing
gateway authentication still applies. Before forwarding each model request,
the gateway MUST verify that its revision is still active and that the model
resolves within that exact immutable scope. It MUST reject a stale or unknown
revision without forwarding. In-flight requests retain their admitted scope.
The Host removes at most one trailing slash from the declared origin path
before appending the fixed suffix; encoded or alternate paths MUST NOT bypass
the gateway's scope check. A scope revision is not a bearer token and MUST NOT
replace the existing gateway authentication.

The gateway MUST apply the same scope check to every scoped model API HTTP request and each
WebSocket `response.create`, including compaction, streaming, response and
item listing, read, deletion, cancellation, and references such as
`previous_response_id` and `item_reference`. Stored responses and asynchronous
completion receipts MUST retain their admitted scope; unknown or legacy
ownership MUST NOT be treated as belonging to the current scope. A late
completion from a retired scope MUST NOT enter its replacement scope.

Authorization, route and candidate resolution, and admission MUST have a
defined atomic ordering against scope revocation. A request admitted before
revocation may finish only against its fixed admitted scope; a request not yet
admitted MUST fail after revocation. Changes to any credential, permission,
short-name mapping, or pool membership MUST retire the old revision before the
new configuration can be used. The gateway MUST NOT fall back to an unscoped
path. A provider MUST omit the declaration when it cannot prove this ordering
across all writers and processes or cannot observe a relevant external change.
The Host MUST bind the scope to its verified profile, plugin source, service,
provider and catalog; it MUST preserve generation fences for live connections.
It may resume a conversation after restart only when the new active scope and
the stored route and catalog evidence agree. A missing or uncertain binding
MUST fail closed; old records without such evidence cannot be silently upgraded.

This is a cooperative contract with the admitted plugin and gateway, not a
proof against malicious trusted code. Declaration does not grant additional
credential access or authorize model, account or history sharing.

## Scoped native model catalog

When both `nativeProviderCapabilities.credentialScopeLease` and
`nativeProviderCapabilities.scopedNativeCatalog` are exactly `true`, a provider
with a credential scope MAY publish `scopedNativeCatalog: true`. The fixed
scoped gateway path serves `GET /models?client_version=<native-version>` under
the same gateway authentication and scope as inference. It returns a JSON
object containing `models`, with exactly one row for each published gateway
model ID and no rows from other publications or scopes. Every row's `slug`
MUST be the exact published gateway model ID. The gateway MUST reject stale
scope revisions before returning model information. The version parameter
contains only a Host-selected native version, not user content or a credential.

The provider MUST NOT supply a URL or arbitrary request headers. The Host MUST
bound response size and duration, reject redirects, and compare the service
generation and scope before and after reading. It MUST NOT treat unverified
metadata, model instructions or inferred capabilities as native evidence. An
explicit user-configured window may be used as a conservative configuration
limit, but MUST NOT be represented as a verified upstream capability. An
absent signal or declaration leaves the previous catalog behavior unchanged.

## Opted-in progressive startup

[Startup v1](../startup/README.md) adds manifest v15 provider ownership, an awaited
base-apply/per-capability-prepare boundary, Node catalog/milestone reports and a
pre-binding observer. It reuses these backend definitions and publication wire;
legacy modules keep their original blocking apply behavior.

## Optional management webpage entry

[Web entry v1](web-entry-v1.md) adds a separate Node declaration and renderer
capability for current owned loopback management origins, including proof for
a separate listener. Reading it does not start, authenticate or navigate a service.

[Authenticated console v1](authenticated-console-v1.md) separately adds an
owner-bound isolated browser mount for a verified existing management session.
[Browser ticket v1](browser-console-v1.md) adds a separate, optional single-use
navigation entry for Hosts with a proved browser request boundary.
