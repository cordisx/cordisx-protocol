import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import Ajv from 'ajv/dist/2020.js'

const root = new URL('../', import.meta.url)
const json = async path => JSON.parse(await readFile(new URL(path, root), 'utf8'))
const metadata = await json('package.json')
assert.deepEqual(metadata.exports['./channel-task-settings/v2'], { types: './types/channel-task-settings.v2.d.ts' })
assert.ok(metadata.files.includes('types/channel-task-settings.v2.d.ts'))
const ajv = new Ajv({ strict: false })
const v1 = ajv.compile(await json('schemas/channel-task-config.v1.schema.json'))
const v2 = ajv.compile(await json('schemas/channel-task-config.v2.schema.json'))
const old = { defaults: { providerId: 'service', model: 'model' }, scopes: [], permissions: [] }
assert.ok(v1(old))
assert.ok(v2(old))
assert.ok(v2({ ...old, externalRuntimePermissions: 'runtime-managed' }))
assert.equal(v1({ ...old, externalRuntimePermissions: 'runtime-managed' }), false)
const current = {
  externalRuntimePermissions: 'runtime-managed',
  defaults: { runtime: 'agy', providerId: 'service', model: 'model', fast: false },
  scopes: [{ id: 'scope', settings: { runtime: 'dsh', projectId: 'project' } }],
  permissions: [{ id: 'owners', effect: 'allow', fields: ['runtime'], runtimeIds: ['agy', 'dsh'] }],
}
assert.ok(v2(current))
assert.equal(v1(current), false)
assert.equal(v2({ ...current, defaults: { runtime: 'unknown' } }), false)
assert.equal(v2({ ...current, permissions: [{ id: 'p', effect: 'allow', runtimeIds: ['unknown'] }] }), false)
assert.equal(v2({ ...current, defaults: { runtime: 'agy', apiKey: 'secret' } }), false)
assert.equal(v2({ ...current, externalRuntimePermissions: 'unreviewed' }), false)
const contract = await readFile(new URL('.agents/docs/channel-runtime/task-settings-v2.md', root), 'utf8')
for (const phrase of ['legacy broad allow', 'denials still apply', 'rechecked before effect', 'must not parse']) {
  assert.ok(contract.includes(phrase), phrase)
}
console.log('Channel task settings v2: runtime, permissions and compatibility passed.')
