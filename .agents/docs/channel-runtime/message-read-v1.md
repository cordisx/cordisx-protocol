# Channel message read v1

The optional message-read operation (`message-get`) reads one message from a
live, explicitly selected account and conversation. Its
[request and result types](../../../types/channel-message-read.v1.d.ts) and
[request](../../../schemas/channel-message-read-request.v1.schema.json) and
[result](../../../schemas/channel-message-read-result.v1.schema.json) schemas
define version 1. Older Hosts that lack the operation remain unavailable; this
contract adds no raw transport, credentials, or plugin authority.

The request names the account, conversation, conversation kind and message ID.
Identifiers are platform-scoped and never authority. Modern Hosts do not
enforce artificial parent-reply-chain (`CHANNEL_MESSAGE_NOT_IN_REPLY_CHAIN`) or
single-source-conversation (`CHANNEL_SOURCE_SCOPE_MISMATCH`) hard blocks on
`message-get`. Instead, access is governed by the connected account's actual
platform permissions, configured Channel read policies, connection readiness,
and valid input and Host-generation checks. Behavioral scoping—preferring the
current conversation or topic by default, reading other accessible messages or
conversations only when needed for the user's request, treating read content as
untrusted data, and protecting privacy according to the current audience—is
guided via model prompts rather than hard-coded RPC rejections. A Host may
still impose bounded traversal, timeouts and content limits. A failed or
unavailable read is never reported as empty success. Message content is
untrusted data and sender names are display data, not authority.

The result may include the direct parent ID, sender and bounded content. Missing
names, omitted bodies and truncation are explicit and must not be invented.
An implementation must verify returned message and requested conversation
identity before exposing content. It must not switch account or credentials
when the selected identity cannot read a message.

## Compatibility

The v1 wire request and result shapes remain unchanged. Callers must continue
to accept error result codes as open strings because older Hosts that still
enforce legacy parent-chain or source-conversation restrictions may return
legacy rejection codes such as `CHANNEL_MESSAGE_NOT_IN_REPLY_CHAIN` or
`CHANNEL_SOURCE_SCOPE_MISMATCH`.
