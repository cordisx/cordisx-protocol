import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import Ajv from 'ajv/dist/2020.js'

const schema = JSON.parse(await readFile(new URL('../schemas/platform-model.v1.schema.json', import.meta.url), 'utf8'))
const validate = new Ajv({ strict: true }).compile(schema)
const attempt = 'turn-input-images-attempt/v1'
const supported = 'turn-input-images/v1'
const unsupported = 'turn-input-images-unsupported/v1'
const model = features => ({
  contract: 'cordisx.platform-model/v1',
  schemaVersion: 1,
  ref: { providerId: 'fixture', modelId: 'fixture-model' },
  hostId: 'fixture-host',
  label: 'Fixture',
  features,
})
for (const features of [[attempt], [attempt, supported], [attempt, unsupported]]) {
  assert.ok(validate(model(features)), 'existing v1 model accepts an additive feature')
}

// A newer client follows the extension only when explicitly advertised.
const clientMayAttempt = features => features.includes(attempt) || features.includes(supported)
assert.equal(clientMayAttempt([attempt]), true)
assert.equal(clientMayAttempt([attempt, unsupported]), true)
assert.equal(clientMayAttempt([supported]), true)
assert.equal(clientMayAttempt([]), false)
assert.equal(clientMayAttempt([unsupported]), false)

// Metadata cannot block an advertised image path; transport rejection or an
// uncertain receipt is not success and does not cause an automatic retry.
const dispatch = ({ features, inputValid, transportAvailable, runtimeResult }) => {
  if (!inputValid || !transportAvailable || !clientMayAttempt(features)) return { sent: 0, retained: true }
  return { sent: 1, retained: runtimeResult !== 'accepted', retried: false }
}
assert.deepEqual(
  dispatch({ features: [attempt, unsupported], inputValid: true, transportAvailable: true, runtimeResult: 'accepted' }),
  {
    sent: 1,
    retained: false,
    retried: false,
  },
)
for (const runtimeResult of ['rejected', 'unknown']) {
  assert.deepEqual(dispatch({ features: [attempt], inputValid: true, transportAvailable: true, runtimeResult }), {
    sent: 1,
    retained: true,
    retried: false,
  })
}
assert.deepEqual(dispatch({ features: [attempt], inputValid: true, transportAvailable: false }), {
  sent: 0,
  retained: true,
})
assert.deepEqual(dispatch({ features: [attempt], inputValid: false, transportAvailable: true }), {
  sent: 0,
  retained: true,
})
