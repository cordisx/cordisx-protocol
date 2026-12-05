import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import addFormats from 'ajv-formats'
import Ajv from 'ajv/dist/2020.js'

const load = async name => JSON.parse(await readFile(new URL(name, import.meta.url), 'utf8'))
const schema = await load('../schemas/platform-execution-policy.v1.schema.json')
const ajv = addFormats(new Ajv())
const validate = ajv.compile(schema)
const recovery = ajv.getSchema(schema.$id + '#/$defs/recovery')
assert.equal(recovery('resume-to-observe-v1'), true)
assert.equal(recovery('auto-resume'), false)
const policy = await load('../test-vectors/platform-execution-policy.v1.json')
assert.ok(validate(policy))
assert.ok(validate({ ...policy, scope: 'custom', approval: 'custom', reviewer: 'guardian', namedProfile: true }))
assert.ok(validate({ ...policy, review: { observationId: 'ba54390e-51c2-4380-a396-2b94bc73b540' } }))
for (
  const extra of [
    { scope: 'unknown' },
    { approval: 'full-access' },
    { access: 'editable' },
    { writableRoots: ['/work'] },
    { networkAccess: null },
    { profileName: 'name' },
    { review: { observationId: 'unverified' } },
    { review: { observationId: 'abc', editable: true } },
    { profileKind: 'unknown' },
  ]
) {
  assert.equal(validate({ ...policy, ...extra }), false)
}
