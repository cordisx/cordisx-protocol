# Message envelope v1

`cordisx.message-envelope/v1` defines an untrusted, display-only structured message envelope (`@cordisx/message/2 `) that separates bounded Host/LLM context from verbatim human message text while remaining backward compatible with [Message origin v1](message-origin-v1.md).

## Wire grammar

Emit the ASCII prefix `@cordisx/message/2 ` at offset zero, followed by a single compact JSON object, LF (`\n`), and the payload:

1. **Header and body only** (`contextLength` omitted or `0`):

```text
@cordisx/message/2 <compact single-line JSON>
<verbatim human body>
```

2. **Header, LLM context, and body** (`contextLength: N > 0`, non-empty body):

```text
@cordisx/message/2 <compact single-line JSON with "contextLength":N>
<exact N LF-normalized UTF-16 code units of LLM context>

<verbatim human body>
```

3. **Header and LLM context only** (`contextLength: N > 0`, no human body):

```text
@cordisx/message/2 <compact single-line JSON with "contextLength":N>
<exact N LF-normalized UTF-16 code units of LLM context>
```

The space after `@cordisx/message/2` is required. The first line may contain at most 16,384 UTF-16 code units before LF. Producers normalize `\r\n` and `\r` in `context` to `\n` before computing `contextLength` and emit `contextLength` only when positive. When `contextLength > 0`, readers accept either exact termination at `N` code units (`body: ""`) or an exact `\n\n` boundary starting at offset `N` followed by `body` (which may be empty or multi-line).

## Validation and fail-closed safety

The header JSON object requires `v: 1` and `kind` from the closed union `channel-incoming`, `channel-reaction`, `host-notice`, `agent-delegated`, `continuation`, `chatroom-assignment`, `origin-tagged`, or `custom`. All validated header strings must contain non-whitespace text, stay within their schema UTF-16 bounds, and exclude Unicode control characters (`\p{Cc}`), format/bidi characters (`\p{Cf}`), unpaired surrogates (`\p{Cs}`), and line or paragraph separators (`\u2028`, `\u2029`).

Readers reject headers that exceed 16,384 UTF-16 code units, lack LF, fail JSON parsing, exceed nesting depth 16, contain prototype keys (`__proto__`, `constructor`, `prototype`) at any depth, fail known-field validation, truncate `contextLength`, or omit the `\n\n` boundary before non-empty body text. Any rejected `@cordisx/message/2 ` or `@cordisx/message/1 ` input fails closed to `{ version: 'plain', raw, body: raw, malformed: true }`. Unknown non-prototype extension fields are ignored when projecting validated fields.

## Backward compatibility

`parseMessageEnvelope` parses `@cordisx/message/2 ` as `version: 2` and delegates `@cordisx/message/1 ` to [Message origin v1](message-origin-v1.md), projecting valid v1 headers into `version: 1`, `kind: 'origin-tagged'`, `source.origin`, and `context: ''`. Unprefixed text returns `{ version: 'plain', raw, body: raw }`.

## Security boundary and redaction

Envelope metadata is supplied by the producer for presentation and inspection only. It grants no identity, delivery authority, permission, membership, or tool capability. Ephemeral Host CLI tokens (`--context <hex>` and `progressToken`) must stay inside `context` and must never appear in the JSON header line. Consumers displaying raw envelopes or context must pass them through `redactEnvelopeContext`, which masks `--context <hex>` and `progressToken` values as `[redacted]`.

Producers and consumers can use the [portable codec](../../runtime/message-envelope.v1.js), [types](../../types/message-envelope.v1.d.ts), [header schema](../../schemas/message-envelope.v1.schema.json), and [compatibility vectors](../../test-vectors/message-envelope.v1.json).
