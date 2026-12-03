# Message origin v1

A producer may attach an untrusted source, sender and chat to plain text. Emit the ASCII prefix `@cordisx/message/1 ` at offset zero, followed by a single JSON object, LF, and the original body. The space after the version is required. The first line may contain at most 4,096 UTF-16 code units before LF. Producers use LF. Readers accept JSON whitespace, including CR immediately before LF. The body may be empty and may contain arbitrary additional lines.

The object requires `source` and may contain `sender` and `chat`. Each identity has a string `id` and an optional string `label`. A string must contain non-whitespace text and may occupy at most 160 UTF-16 code units. Reject Unicode controls, format characters, unpaired surrogates and line or paragraph separators. Use JSON escaping for quotes, backslashes and other escaped input. Producers emit unique member names. For compatibility with JSON.parse, readers use the last value of a duplicate name. Unknown fields may extend the header or an identity. Only validated own data fields are projected.

A source ID distinguishes the producing system or account. Sender and chat IDs are scoped to that source. Labels can coincide. Consumers may select and order visible fields, render IDs for disambiguation and reveal the original message. Render labels and bodies as appropriately escaped text. An absent, unsupported, malformed or oversized header leaves the entire original text visible. Forwarding the original text preserves unrecognized extensions. Older consumers may display the complete message verbatim.

Source metadata is supplied by the author of the text. It grants no identity, delivery authority, permission, membership or ability to invoke tools. Authenticate the actual sender and target independently. Producers can use the [portable codec](../../runtime/message-origin.v1.js), [types](../../types/message-origin.v1.d.ts), [header schema](../../schemas/message-origin.v1.schema.json) and [compatibility vectors](../../test-vectors/message-origin.v1.json).

```text
@cordisx/message/1 {"source":{"id":"ade"},"sender":{"id":"local-17","label":"林"}}
本地消息。
```

```text
@cordisx/message/1 {"source":{"id":"feishu/work"},"sender":{"id":"user-17","label":"林"},"chat":{"id":"chat-24"}}
群内消息。
```
