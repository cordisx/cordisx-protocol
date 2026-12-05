import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import Ajv from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'

const load = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'))
const ajv = new Ajv({ strict: true, strictRequired: false })
addFormats(ajv)
for (const name of ['platform-model', 'platform-session', 'platform-input-receipt']) {
  ajv.addSchema(await load('../schemas/' + name + '.v1.schema.json'))
}
const fixture = await load('../test-vectors/platform-input-receipt.v1.json')
const validate = ajv.getSchema(
  'https://raw.githubusercontent.com/cordisx/cordisx-protocol/main/schemas/platform-input-receipt.v1.schema.json',
)
assert.ok(validate(fixture))
assert.ok(validate({ ...fixture, expectedItemId: 'unique-user-item' }))
for (
  const patch of [{ inputId: '' }, { session: { remoteSessionId: 's' } }, { status: 'executed' }, {
    action: 'interrupt',
  }, { message: 'private' }]
) {
  assert.equal(validate({ ...fixture, ...patch }), false)
}

const settingsSchema = await load('../schemas/platform-creation-settings.v1.schema.json')
const settings = ajv.compile(settingsSchema)
const selected = await load('../test-vectors/platform-creation-settings.v1.json')
assert.ok(settings(selected))
for (
  const patch of [{ reviewMcp: true }, { enableMcp: ['server'] }, { disableMcp: ['a.b'] }, {
    disableTools: [{ server: 's', tools: ['r', 'r'] }],
  }]
) assert.equal(settings({ ...selected, ...patch }), false)

const change = ajv.compile(await load('../schemas/platform-model-change.v1.schema.json'))
const sameProvider = {
  action: 'configure-model-v1',
  session: fixture.session,
  modelId: 'next',
  expectedModelId: 'prior',
}
assert.ok(change(sameProvider))
assert.equal(change({ ...sameProvider, providerId: 'another' }), false)

const fastSettings = ajv.compile(await load('../schemas/platform-creation-settings.v2.schema.json'))
const fastChange = ajv.compile(await load('../schemas/platform-fast-mode.v1.schema.json'))
for (const fastMode of [false, true]) {
  const v2 = { ...selected, contract: 'cordisx.platform-creation-settings/v2', schemaVersion: 2, fastMode }
  assert.ok(fastSettings(v2))
  assert.equal(settings(v2), false)
  assert.equal(fastSettings({ ...v2, fastMode: null }), false)
  const request = { action: 'configure-fast-mode-v1', expectedModelId: 'current', session: fixture.session, fastMode }
  assert.ok(fastChange(request))
  assert.equal(fastChange({ ...request, fastMode: 'priority' }), false)
  assert.equal(fastChange({ ...request, providerId: 'another' }), false)
}

const question = ajv.compile(await load('../schemas/platform-question.v1.schema.json'))
const reply = {
  action: 'answer-question-v1',
  session: fixture.session,
  turnId: 'turn',
  requestKey: 'request',
  answers: [{ questionId: 'q', skip: true }],
}
assert.ok(question(reply))
assert.ok(question({ ...reply, answers: [{ questionId: 'q', text: 'answer' }] }))
assert.ok(question({ ...reply, answers: [{ questionId: 'q', option: 0 }] }))
assert.equal(question({ ...reply, answers: [{ questionId: 'q', option: 0, text: 'ambiguous' }] }), false)
