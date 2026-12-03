import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import Ajv from 'ajv/dist/2020.js'
import { MESSAGE_ORIGIN_PREFIX, parseOriginMessage, serializeOriginMessage } from '@cordisx/protocol/message-origin/v1'
const load = async name => JSON.parse(await readFile(new URL(name, import.meta.url), 'utf8'))
const schema = new Ajv().compile(await load('../schemas/message-origin.v1.schema.json'))
for (const example of await load('../test-vectors/message-origin.v1.json')) {
  assert.deepEqual(parseOriginMessage(example.raw), example)
  if (example.metadata) {
    assert.ok(schema(example.metadata))
    const serialized = serializeOriginMessage(example.metadata, example.body)
    assert.deepEqual(parseOriginMessage(serialized), { ...example, raw: serialized })
  }
}
const line = MESSAGE_ORIGIN_PREFIX + '{"source":{"id":"x"}}'
for (const header of [line.padEnd(4096), line.padEnd(4097)]) {
  assert.equal(!!parseOriginMessage(header + '\nbody').metadata, header.length === 4096)
}
for (const id of ['😀'.repeat(81), '\ud800', '\u0000', '\u2067', ' \t']) {
  assert.throws(() => serializeOriginMessage({ source: { id } }, ''))
}
assert.ok(parseOriginMessage(serializeOriginMessage({ source: { id: '😀'.repeat(80) } }, '')).metadata)
