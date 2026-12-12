import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import Ajv from 'ajv/dist/2020.js'
import {
  appendEnvelopeContext,
  formatMessageEnvelope,
  MESSAGE_ENVELOPE_CONTRACT,
  MESSAGE_ENVELOPE_MAX_HEADER_LENGTH,
  MESSAGE_ENVELOPE_PREFIX,
  parseMessageEnvelope,
  redactEnvelopeContext,
} from '@cordisx/protocol/message-envelope/v1'

const load = async name => JSON.parse(await readFile(new URL(name, import.meta.url), 'utf8'))
const schema = new Ajv({ strict: true }).compile(await load('../schemas/message-envelope.v1.schema.json'))

assert.equal(MESSAGE_ENVELOPE_PREFIX, '@cordisx/message/2 ')
assert.equal(MESSAGE_ENVELOPE_CONTRACT, 'cordisx.message-envelope/v1')
assert.equal(MESSAGE_ENVELOPE_MAX_HEADER_LENGTH, 16384)

for (const example of await load('../test-vectors/message-envelope.v1.json')) {
  const parsed = parseMessageEnvelope(example.raw)
  assert.deepEqual(parsed, example)
  if (example.version === 2) {
    assert.ok(schema(example.header), JSON.stringify(schema.errors))
    const { contextLength: _ignored, ...headerInput } = example.header
    const formatted = formatMessageEnvelope({
      header: headerInput,
      context: example.context,
      body: example.body,
    })
    assert.deepEqual(parseMessageEnvelope(formatted), { ...example, raw: formatted })
  }
}

// Header line UTF-16 length boundary: 16384 accepted, 16385 rejected fail-closed.
const baseLine = MESSAGE_ENVELOPE_PREFIX + '{"v":1,"kind":"host-notice"}'
for (const line of [baseLine.padEnd(16384), baseLine.padEnd(16385)]) {
  const result = parseMessageEnvelope(line + '\nbody')
  assert.equal(result.version, line.length === 16384 ? 2 : 'plain')
  if (result.version === 'plain') assert.equal(result.malformed, true)
}

// Oversized header fails formatMessageEnvelope.
assert.throws(() =>
  formatMessageEnvelope({
    header: {
      kind: 'custom',
      details: {
        sections: Array.from({ length: 16 }, (_, index) => ({
          id: `s-${index}`,
          title: `Section ${index}`,
          entries: Array.from({ length: 32 }, (_, entryIndex) => ({
            key: `k-${entryIndex}`,
            value: 'x'.repeat(100),
          })),
        })),
      },
    },
    body: 'body',
  }), TypeError)

// Schema rejects forbidden prototype keys.
assert.equal(schema(JSON.parse('{"v":1,"kind":"host-notice","__proto__":{}}')), false)
assert.equal(schema(JSON.parse('{"v":1,"kind":"host-notice","constructor":{}}')), false)
assert.equal(schema(JSON.parse('{"v":1,"kind":"host-notice","prototype":{}}')), false)

// Unsafe characters and invalid types fail formatMessageEnvelope.
for (const bad of ['\ud800', '\u0000', '\u2067', '\u2028', '\u2029', ' \t', 'a'.repeat(257)]) {
  assert.throws(() => formatMessageEnvelope({ header: { kind: 'host-notice', operationId: bad } }), TypeError)
}
assert.throws(() => formatMessageEnvelope({ header: { kind: 'host-notice', operationId: null } }), TypeError)
assert.throws(() => parseMessageEnvelope(123), TypeError)

// Excessive nesting depth fails closed.
const deeplyNested = '{"v":1,"kind":"origin-tagged","extra":' + '{"a":'.repeat(20) + '1' + '}'.repeat(20) + '}'
assert.deepEqual(parseMessageEnvelope(`${MESSAGE_ENVELOPE_PREFIX}${deeplyNested}\nbody`), {
  version: 'plain',
  raw: `${MESSAGE_ENVELOPE_PREFIX}${deeplyNested}\nbody`,
  body: `${MESSAGE_ENVELOPE_PREFIX}${deeplyNested}\nbody`,
  malformed: true,
})

// CRLF normalization in context.
const crlfWire = formatMessageEnvelope({
  header: { kind: 'channel-incoming', operationId: 'op-crlf' },
  context: 'line1\r\nline2\rline3',
  body: 'human\r\ntext',
})
const crlfParsed = parseMessageEnvelope(crlfWire)
assert.equal(crlfParsed.version, 2)
assert.equal(crlfParsed.context, 'line1\nline2\nline3')
assert.equal(crlfParsed.header.contextLength, 17)
assert.equal(crlfParsed.body, 'human\r\ntext')

// appendEnvelopeContext on context+body, context-only, body-only, empty extraContext, and non-v2 rejection.
const appendedWithBody = appendEnvelopeContext(crlfWire, '{"attachment":"a.png"}\r\n{"handling":"local"}')
const parsedAppendedWithBody = parseMessageEnvelope(appendedWithBody)
assert.equal(parsedAppendedWithBody.version, 2)
assert.equal(parsedAppendedWithBody.context, 'line1\nline2\nline3\n{"attachment":"a.png"}\n{"handling":"local"}')
assert.equal(parsedAppendedWithBody.body, 'human\r\ntext')
assert.equal(appendEnvelopeContext(crlfWire, ''), crlfWire)

const contextOnlyWire = formatMessageEnvelope({
  header: { kind: 'host-notice', notice: { code: 'progress' } },
  context: 'First line',
})
const appendedContextOnly = appendEnvelopeContext(contextOnlyWire, 'Second line')
assert.equal(parseMessageEnvelope(appendedContextOnly).context, 'First line\nSecond line')
assert.equal(parseMessageEnvelope(appendedContextOnly).body, '')
assert.equal(appendedContextOnly.endsWith('\n\n'), false)

const bodyOnlyWire = formatMessageEnvelope({
  header: { kind: 'agent-delegated' },
  body: 'Do work',
})
const appendedBodyOnly = appendEnvelopeContext(bodyOnlyWire, 'Added context')
assert.equal(parseMessageEnvelope(appendedBodyOnly).context, 'Added context')
assert.equal(parseMessageEnvelope(appendedBodyOnly).body, 'Do work')
assert.throws(() => appendEnvelopeContext('plain text', 'extra'), TypeError)

// redactEnvelopeContext masks --context <hex> and progressToken idempotently.
const secretSample = [
  'cordisx channel send --context a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718 --text hi',
  'cordisx channel send --context="0123456789abcdef"',
  "cordisx channel send --context='ABCDEF0123456789'",
  'cordisx channel send --context=deadbeef12345678',
  'progressToken:"tok_abc_123"',
  '{"progressToken": "tok\\"escaped"}',
  "progressToken='tok_single'",
  'progressToken=tok_unquoted',
  'untouched --context short and normal text',
].join('\n')
const redacted = redactEnvelopeContext(secretSample)
assert.equal(
  redacted,
  [
    'cordisx channel send --context [redacted] --text hi',
    'cordisx channel send --context="[redacted]"',
    "cordisx channel send --context='[redacted]'",
    'cordisx channel send --context=[redacted]',
    'progressToken:"[redacted]"',
    '{"progressToken": "[redacted]"}',
    "progressToken='[redacted]'",
    'progressToken=[redacted]',
    'untouched --context short and normal text',
  ].join('\n'),
)
assert.equal(redactEnvelopeContext(redacted), redacted)
assert.throws(() => redactEnvelopeContext(null), TypeError)

// Optional source.sender.avatarUrl round-trips and enforces 4096-char upper bound.
const avatarWire = formatMessageEnvelope({
  header: {
    kind: 'channel-incoming',
    source: {
      channel: { adapterId: 'feishu' },
      sender: { id: 'ou_1', name: 'Alice', avatarUrl: 'data:image/png;base64,iVBORw0KGgo=' },
    },
  },
  body: 'hi',
})
const avatarParsed = parseMessageEnvelope(avatarWire)
assert.equal(avatarParsed.version, 2)
assert.equal(avatarParsed.header.source?.sender?.avatarUrl, 'data:image/png;base64,iVBORw0KGgo=')
assert.ok(schema(avatarParsed.header), JSON.stringify(schema.errors))
assert.throws(() =>
  formatMessageEnvelope({
    header: {
      kind: 'channel-incoming',
      source: { sender: { id: 'ou_1', avatarUrl: 'a'.repeat(4097) } },
    },
  }), TypeError)
