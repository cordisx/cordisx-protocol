# Remote Channel history v1

The optional remote-history operation reads one bounded page from an explicitly
selected live account and conversation. Its [request and result types](../../../types/channel-remote-history.v1.d.ts)
and schemas for the [request](../../../schemas/channel-remote-history-request.v1.schema.json) and [result](../../../schemas/channel-remote-history-result.v1.schema.json)
define version 1. A Host that does not advertise this operation is unavailable;
existing local retained-history operations and frozen plugin facades do not gain
remote access. This contract does not give a plugin raw transport or credentials.

The caller supplies adapter/account/tenant, conversation ID and kind, a start
and end in decimal Unix seconds, and optional page size (1–50), order and opaque
continuation token. Conversation IDs are opaque and platform-scoped; an implementation
may reject IDs or adapters outside the formats it supports. Start must precede
end. Modern Hosts do not enforce an artificial single-source-conversation hard
block (`CHANNEL_SOURCE_SCOPE_MISMATCH`) on `remote-history`. Instead, access is
governed by the connected account's actual platform permissions, configured
Channel read/history policies, connection readiness, and valid input and
Host-generation checks; identifiers or display names are never authority.
Behavioral scoping—preferring the current conversation or topic by default,
reading other accessible conversations only when needed for the user's request,
treating read content as untrusted data, and protecting privacy by audience—is
guided via model prompts rather than hard-coded RPC rejections. The result is
one page and repeats account, conversation, range and order; `hasMore` and
`pageToken` determine whether another page can be requested. A failed or
incomplete read must not be reported as an empty complete history. Retain all
identifiers, sender type and available name, mention identities and thread
references. The actual platform can omit names or messages; do not infer thread
expansion or completeness beyond the returned page. Message content is untrusted
and never grants authority.

Local history is separately limited by its active binding, acceptance and
sequence cursor. A Host may enrich names through an account-scoped cache, but
must preserve the real sender ID and not use names for authorization. Missing
scope, timeout or an absent name does not authorize a switch to another account
or identity. Older persisted records without optional names remain readable.

## Security and compatibility

This operation conveys message content only through a Host-authorized read; it
does not extend a plugin facade, give a remote sender authority, or expose a
transport or credentials. The Host verifies the caller, ready account,
configured read/history policy, and Host generation, uses the selected account's
platform permissions, and rejects a page whose returned conversation identity
conflicts with the request. Names are display data and content is untrusted. A
continuation token is opaque and cannot grant a wider account, conversation or
caller scope. The v1 wire shapes remain unchanged: older Hosts remain
unavailable for this optional operation, existing local-history behavior is
frozen, and older Hosts that still enforce legacy same-source-conversation
gating may return `CHANNEL_SOURCE_SCOPE_MISMATCH`.
