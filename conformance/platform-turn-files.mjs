import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import Ajv from 'ajv/dist/2020.js'

const load = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'))
const verify = new Ajv({ strict: true }).compile(await load('../schemas/platform-turn-files.v1.schema.json'))
const valid = await load('../test-vectors/platform-turn-files.v1.json')
assert.ok(verify(valid))
for (
  const patch of [
    { name: '../outside' },
    { name: '..' },
    { name: 'line\nbreak' },
    { url: 'https://example.com/' },
    { mediaType: 'image/svg+xml' },
    { data: 'not base64' },
    { data: '' },
  ]
) {
  assert.equal(verify({ ...valid, items: [{ ...valid.items[0], ...patch }] }), false)
}
assert.equal(verify({ ...valid, items: [] }), false)
assert.equal(verify({ ...valid, items: [...valid.items, ...valid.items, ...valid.items] }), false)

const schema = await load('../schemas/platform-turn-files.v1.schema.json')
const checkDiagnostic = new Ajv({ strict: true }).compile(schema.$defs.fileInputDiagnostic)
const refusal = { kind: 'image', reason: 'unsupported', dispatch: 'not-dispatched' }
assert.ok(checkDiagnostic(refusal))
assert.ok(checkDiagnostic({ ...refusal, reason: 'capability-unconfirmed' }))
for (const change of [{ reason: 'timeout' }, { dispatch: 'unknown' }, { kind: 'file' }, { name: 'content.png' }]) {
  assert.equal(checkDiagnostic({ ...refusal, ...change }), false)
}
