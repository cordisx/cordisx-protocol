import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import Ajv from 'ajv/dist/2020.js'

const load = async name => JSON.parse(await readFile(new URL(`../schemas/${name}.v1.schema.json`, import.meta.url)))
const ajv = new Ajv({ strict: true })
ajv.addSchema(await load('platform-model'))
const schema = await load('platform-runtime-catalog')
ajv.addSchema(schema)
const validate = ajv.getSchema(schema.$id)
assert.ok(validate)
const target = {
  runtimeId: 'codex',
  runtimeLabel: 'Codex',
  serviceId: 'service/local',
  serviceLabel: 'Service',
  model: {
    contract: 'cordisx.platform-model/v1',
    schemaVersion: 1,
    ref: { providerId: 'service/local', modelId: 'model' },
    hostId: 'local',
    label: 'Model',
  },
}
const catalog = { contract: 'cordisx.platform-runtime-catalog/v1', schemaVersion: 1, targets: [target] }
assert.equal(validate(catalog), true)
assert.equal(validate({ ...catalog, targets: [{ ...target, runtimeId: '' }] }), false)
assert.equal(validate({ ...catalog, targets: [{ ...target, serviceId: undefined }] }), false)
assert.equal(validate({ ...catalog, targets: [{ ...target, model: { ...target.model, ref: {} } }] }), false)
assert.equal(validate({ ...catalog, targets: Array(1001).fill(target) }), false)
const remote = { ...target, workspace: { kind: 'ssh', cwd: '/work/project' } }
assert.equal(validate({ ...catalog, targets: [remote] }), true)
for (const workspace of [{ kind: 'ssh', cwd: '../local' }, { kind: 'ssh', cwd: '/w', host: 'example' }]) {
  assert.equal(validate({ ...catalog, targets: [{ ...target, workspace }] }), false)
}
console.log('Platform runtime catalog schema passed')
