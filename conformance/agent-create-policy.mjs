import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import Ajv2020 from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'

const base = 'https://raw.githubusercontent.com/cordisx/cordisx-protocol/main/schemas/'
const ajv = new Ajv2020({ strict: true })
addFormats(ajv)
for (const file of await readdir(new URL('../schemas/', import.meta.url))) {
  if (file.endsWith('.schema.json')) {
    ajv.addSchema(JSON.parse(await readFile(new URL(`../schemas/${file}`, import.meta.url), 'utf8')))
  }
}
const validate = ajv.getSchema(`${base}permission-policy.v6.schema.json`)
const declaration = '{"name":"agents.create","required":true,"scope":{}}'
const fingerprint = `sha256:${createHash('sha256').update(declaration).digest('hex')}`
assert.equal(fingerprint, 'sha256:dc22dc2c58753e713f71387ffd83b1a8542da12d74bf7cf3f524f60c11c13155')
const policy = {
  $schema: `${base}permission-policy.v6.schema.json`,
  schemaVersion: 6,
  key: {
    profileId: 'default',
    identity: { source: 'https://example.test/plugin', pluginId: 'plugin' },
    capability: 'agents.create',
    scope: { newSessions: true },
    securityFingerprint: fingerprint,
  },
  policy: 'allow-persistent',
}
assert.equal(validate(policy), true)
for (
  const invalid of [
    { ...policy, key: { ...policy.key, capability: 'sessions.read' } },
    { ...policy, key: { ...policy.key, scope: { newSessions: false } } },
    { ...policy, key: { ...policy.key, scope: { newSessions: true, sessionIds: ['existing'] } } },
    { ...policy, key: { ...policy.key, securityFingerprint: 'not-a-hash' } },
    { ...policy, policy: 'allow-once' },
  ]
) assert.equal(validate(invalid), false)
