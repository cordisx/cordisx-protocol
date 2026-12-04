import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import Ajv2020 from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'

const schemaDir = new URL('../schemas/', import.meta.url)
const ajv = new Ajv2020({ allErrors: true, strict: true, allowUnionTypes: true })
addFormats(ajv)
for (const name of (await readdir(schemaDir)).filter(name => name.endsWith('.schema.json'))) {
  ajv.addSchema(JSON.parse(await readFile(new URL(name, schemaDir), 'utf8')))
}
const base = 'https://raw.githubusercontent.com/cordisx/cordisx-protocol/main/schemas/'
const planSchema = `${base}permission-authorization-plan.v8.schema.json`
const decisionSchema = `${base}permission-authorization-decision.v8.schema.json`
const validPlan = ajv.getSchema(planSchema)
const validDecision = ajv.getSchema(decisionSchema)
const certification = JSON.parse(
  await readFile(
    new URL('../test-vectors/marketplace-certified-permission-projection/valid/active.json', import.meta.url),
    'utf8',
  ),
).value
const text = { key: 'permission.test', fallback: 'Test permission' }
const reference = {
  kind: 'host-verified-certified-artifact',
  pluginId: certification.pluginId,
  version: certification.version,
  integrity: certification.integrity,
  fingerprint: certification.fingerprint,
  revision: certification.revision,
  expiresAt: certification.expiresAt,
}
const item = {
  capability: 'models.read',
  required: true,
  scope: {},
  securityFingerprint: `sha256:${'a'.repeat(64)}`,
  policy: 'ask',
  decisionRequired: false,
  authorizationMode: 'certified-policy',
  resourceClass: 'non-dom',
  certifiedImplicitApproval: false,
  certification: reference,
  sensitivity: 'low',
  persistentAllow: true,
  persistentDeny: true,
  allowedDecisions: ['allow-once', 'allow-persistent', 'deny-once', 'deny-persistent'],
  defaultDecision: 'allow-persistent',
  presentation: { name: text, description: text, risk: text, limitation: text },
}
const plan = {
  $schema: planSchema,
  schemaVersion: 8,
  planId: 'operation-1',
  operation: 'install',
  profileId: 'test',
  identity: { source: certification.source, pluginId: certification.pluginId },
  catalogVersion: '2026-08-24',
  binding: { operationId: 'operation-1', runtimeGeneration: 'runtime-1' },
  declarations: [item],
}
assert.equal(validPlan(plan), true, JSON.stringify(validPlan.errors))
assert.equal(validPlan({ ...plan, declarations: [{ ...item, required: false }] }), true)
assert.equal(validPlan({ ...plan, operation: 'runtime' }), true)
for (
  const invalid of [
    { ...item, certification: undefined },
    { ...item, certification },
    { ...item, certification: { ...reference, fingerprint: 'invalid' } },
    { ...item, decisionRequired: true },
    { ...item, policy: 'deny-persistent' },
    { ...item, authorizationMode: 'explicit-user' },
  ]
) assert.equal(validPlan({ ...plan, declarations: [invalid] }), false)
const decision = {
  $schema: decisionSchema,
  schemaVersion: 8,
  origin: 'host-no-decision',
  planId: plan.planId,
  operation: plan.operation,
  profileId: plan.profileId,
  identity: plan.identity,
  binding: plan.binding,
  decisions: [],
}
assert.equal(validDecision(decision), true, JSON.stringify(validDecision.errors))
const selection = {
  capability: item.capability,
  scope: item.scope,
  securityFingerprint: item.securityFingerprint,
  decision: 'allow-once',
}
assert.equal(validDecision({ ...decision, origin: 'explicit-user', decisions: [selection] }), true)
assert.equal(validDecision({ ...decision, decisions: [selection] }), false)
assert.equal(
  ajv.getSchema(`${base}permission-authorization-plan.v7.schema.json`)({
    ...plan,
    $schema: `${base}permission-authorization-plan.v7.schema.json`,
    schemaVersion: 7,
  }),
  false,
)

// JSON Schema cannot establish owner-held trust, artifact identity or freshness.
// This deliberately small reference model states the additional prerequisites.
function automaticAccess({ candidate, artifact, trusted, enabled, userPolicy, now }) {
  if (!trusted || !enabled || userPolicy === 'deny-persistent' || candidate.status !== 'active') return false
  return candidate.source === artifact.source && candidate.pluginId === artifact.pluginId
    && candidate.version === artifact.version && candidate.integrity === artifact.integrity
    && Date.parse(candidate.reviewedAt) <= now && now < Date.parse(candidate.expiresAt)
}
const artifact = {
  source: certification.source,
  pluginId: certification.pluginId,
  version: certification.version,
  integrity: certification.integrity,
}
const context = {
  candidate: certification,
  artifact,
  trusted: true,
  enabled: true,
  userPolicy: 'ask',
  now: Date.parse('2026-08-24T13:00:00Z'),
}
assert.equal(automaticAccess(context), true)
for (
  const changed of [
    { trusted: false },
    { enabled: false },
    { userPolicy: 'deny-persistent' },
    { now: Date.parse(certification.expiresAt) },
    { candidate: { ...certification, status: 'revoked' } },
    { artifact: { ...artifact, source: 'https://github.com/example/other' } },
    { artifact: { ...artifact, pluginId: 'other' } },
    { artifact: { ...artifact, version: '1.3.1' } },
    { artifact: { ...artifact, integrity: `sha256:${'b'.repeat(64)}` } },
  ]
) assert.equal(automaticAccess({ ...context, ...changed }), false)
console.log('Certified policy v8 schema conformance passed')
