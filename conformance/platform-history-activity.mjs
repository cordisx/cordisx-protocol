import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import Ajv from 'ajv/dist/2020.js'

const load = async name => JSON.parse(await readFile(new URL(name, import.meta.url), 'utf8'))
const schema = await load('../schemas/platform-history-activity.v1.schema.json')
const ajv = new Ajv({ strict: true })
const validate = ajv.compile(schema)
const summary = ajv.compile(schema.$defs.imageAttachmentSummary)
assert.ok(summary({ images: 2 }))
for (const invalid of [{ images: 0 }, { images: 1.5 }, { images: 1, path: '/tmp/x' }, {}]) {
  assert.equal(summary(invalid), false)
}
const tool = await load('../test-vectors/platform-history-activity.v1.json')
assert.ok(validate(tool))
const { contract, schemaVersion } = tool
assert.ok(validate({ contract, schemaVersion, kind: 'compaction', state: 'unknown' }))
assert.ok(validate({ contract, schemaVersion, kind: 'error', state: 'failed' }))
for (
  const patch of [{ name: 'foo/bar' }, { exitCode: 0.5 }, { arguments: {} }, { kind: 'compaction' }, {
    kind: 'error',
    state: 'completed',
  }]
) {
  assert.equal(validate({ ...tool, ...patch }), false)
}
