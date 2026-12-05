import assert from 'node:assert/strict'
import { createHash, createHmac, randomBytes } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import Ajv from 'ajv/dist/2020.js'

const root = new URL('../', import.meta.url)
const read = async path => JSON.parse(await readFile(new URL(path, root), 'utf8'))
const ajv = new Ajv({ strict: true })
ajv.addSchema(await read('schemas/platform-model.v1.schema.json'))
const creation = await read('schemas/platform-creation-settings.v1.schema.json')
const settings = (await read('schemas/platform-continuation-preview-request.v1.schema.json')).$defs.effortSettings
for (const field of settings.required) assert.deepEqual(settings.properties[field], creation.properties[field])
const compile = async name => ajv.compile(await read(`schemas/${name}.v1.schema.json`))
const preview = await compile('platform-continuation-preview-request')
const disclosure = await compile('platform-continuation-disclosure')
const request = await compile('platform-continuation-request')
const result = await compile('platform-continuation-result')

const source = { providerId: 'codex-service', remoteSessionId: 'source' }
const target = { providerId: 'agy-local', modelId: 'model' }
const events = await compile('platform-continuation-events')
const event = { operationId: 'op', occurredAt: '2026-01-01T00:00:00.000Z', direction: 'outgoing', mode: 'linked' }
const page = {
  contract: 'cordisx.platform-continuation-events/v1',
  schemaVersion: 1,
  truncated: false,
  events: [event],
}
assert.ok(events(page))
assert.ok(events({ ...page, events: [{ ...event, peer: source, targetModel: target }] }))
for (
  const bad of [{ ...event, direction: 'unknown' }, { ...event, state: 'pending' }, { ...event, text: 'private' }, {
    ...event,
    peer: { remoteSessionId: 'missing-provider' },
  }, { ...event, occurredAt: 'later' }]
) {
  assert.equal(events({ ...page, events: [bad] }), false)
}
assert.equal(events({ ...page, events: Array(65).fill(event) }), false)

const digest = 'a'.repeat(64)
const previewRequest = {
  contract: 'cordisx.platform-continuation-preview-request/v1',
  source,
  target,
  mode: 'linked',
}
const base = {
  contract: 'cordisx.platform-continuation-disclosure/v1',
  source,
  target,
  mode: 'linked',
  logicalConversationId: 'logical',
  expectedRevision: 0,
  destination: { runtimeId: 'agy', runtimeLabel: 'AGY', serviceId: 'native:agy', serviceLabel: 'AGY' },
  historyCategories: ['user-text', 'assistant-text'],
  omitted: ['attachment', 'raw-reasoning', 'encrypted-reasoning'],
  handoff: 'none',
  targetProviderMayReceive: true,
  disclosureDigest: digest,
}
const send = {
  contract: 'cordisx.platform-continuation-request/v1',
  operationId: 'op',
  source,
  target,
  mode: 'linked',
  historyCategories: ['user-text'],
  disclosureDigest: digest,
}

// Preview: exact identities, no actor, no fresh mode.
assert.ok(preview(previewRequest))
assert.ok(preview({ ...previewRequest, mode: 'fork' }))
assert.equal(preview({ ...previewRequest, mode: 'fresh' }), false)
assert.equal(preview({ ...previewRequest, actor: { principal: 'x' } }), false)
assert.equal(preview({ ...previewRequest, source: { providerId: 'codex-service' } }), false)
assert.equal(preview({ ...previewRequest, target: { providerId: 'agy-local', model: 'model' } }), false)

// Disclosure: linked lists categories; fork states inheritance; no checkpoint; provider disclosure is explicit.
assert.ok(disclosure(base))
const { historyCategories: _categories, ...withoutCategories } = base
assert.ok(disclosure({ ...withoutCategories, mode: 'fork', inheritsHistory: true }))
assert.equal(disclosure(withoutCategories), false)
assert.equal(disclosure({ ...base, historyCategories: [] }), false)
assert.equal(disclosure({ ...base, mode: 'fork', inheritsHistory: true }), false)
assert.equal(disclosure({ ...base, handoff: 'checkpoint' }), false)
assert.equal(disclosure({ ...base, targetProviderMayReceive: false }), false)
assert.equal(disclosure({ ...base, omitted: ['invented'] }), false)
assert.equal(disclosure({ ...base, disclosureDigest: 'short' }), false)
assert.equal(disclosure({ ...base, destination: { runtimeId: 'agy' } }), false)

// Request: single-use id, digest-bound, no actor/Channel/binding fields.
assert.ok(request(send))
assert.ok(request({ ...send, mode: 'fork', historyCategories: undefined }))
assert.equal(request({ ...send, historyCategories: undefined }), false)
assert.equal(request({ ...send, mode: 'fork' }), false)
assert.equal(request({ ...send, disclosureDigest: undefined }), false)
for (const forged of ['actor', 'principal', 'channel', 'binding', 'accountId', 'tenantId', 'profileId', 'hostId']) {
  assert.equal(request({ ...send, [forged]: 'forged' }), false, forged)
}
assert.equal(request({ ...send, operationId: '' }), false)

const effort = { contract: 'cordisx.platform-creation-settings/v1', schemaVersion: 1, reasoningEffort: 'high' }
for (const [validate, sample] of [[preview, previewRequest], [disclosure, base], [request, send]]) {
  assert.ok(validate({ ...sample, settings: effort }))
  assert.equal(validate({ ...sample, settings: { ...effort, disableMcp: 'configured' } }), false)
  assert.equal(validate({ ...sample, settings: { ...effort, reasoningEffort: '' } }), false)
}

// Result closure.
const ok = { contract: 'cordisx.platform-continuation-result/v1', operationId: 'op' }
assert.ok(result({ ...ok, state: 'pending' }))
assert.ok(result({ ...ok, state: 'applied', destination: source, settingsStatus: 'applied' }))
assert.equal(result({ ...ok, state: 'unknown', destination: source, settingsStatus: 'applied' }), false)
assert.ok(result({ ...ok, state: 'applied', destination: { providerId: 'agy-local', remoteSessionId: 'new' } }))
assert.ok(result({ ...ok, state: 'rejected', code: 'DISCLOSURE_STALE' }))
assert.ok(result({ ...ok, state: 'unknown' }))
assert.ok(result({ ...ok, state: 'unknown', destination: { providerId: 'agy-local', remoteSessionId: 'new' } }))
assert.equal(result({ ...ok, state: 'applied' }), false)
assert.equal(result({ ...ok, state: 'rejected' }), false)
assert.equal(result({ ...ok, state: 'unknown', code: 'RETRY' }), false)

// Reference model: Host-derived actor, Host-issued digest binding, mode & category verification,
// single-use intent, and unknown outcomes never retried automatically.
const clientSha256 = value => createHash('sha256').update(JSON.stringify(value)).digest('hex')

class ReferenceHost {
  #secret = randomBytes(32)
  intents = new Map()
  effects = 0
  sourceVersion = 'v1'
  permissionVersion = 'perm-v1'
  allowedCategories = ['user-text', 'assistant-text']
  allowFork = true
  destinationInfo = {
    runtimeId: 'agy',
    runtimeLabel: 'AGY',
    serviceId: 'native:agy',
    serviceLabel: 'AGY',
  }

  constructor(nativeCreate) {
    this.nativeCreate = nativeCreate
  }

  #computeDisclosure(actor, { source: src, target: tgt, mode, settings }) {
    if (mode === 'fork' && !this.allowFork) return undefined
    if (mode === 'linked' && this.allowedCategories.length === 0) return undefined
    const common = {
      contract: 'cordisx.platform-continuation-disclosure/v1',
      source: src,
      target: tgt,
      ...(settings ? { settings } : {}),
      mode,
      logicalConversationId: 'logical',
      expectedRevision: 0,
      destination: { ...this.destinationInfo },
      omitted: ['attachment', 'raw-reasoning', 'encrypted-reasoning'],
      handoff: 'none',
      targetProviderMayReceive: true,
    }
    const body = mode === 'fork'
      ? { ...common, inheritsHistory: true }
      : { ...common, historyCategories: [...this.allowedCategories] }
    // Host-private HMAC prevents clients from minting valid digests over public fields.
    const disclosureDigest = createHmac('sha256', this.#secret)
      .update(JSON.stringify([actor, body, this.sourceVersion, this.permissionVersion]))
      .digest('hex')
    return { ...body, disclosureDigest }
  }

  disclose(actor, input) {
    assert.ok(preview(input))
    const issued = this.#computeDisclosure(actor, input)
    assert.ok(issued && disclosure(issued))
    return issued
  }

  reconcile(actor, operationId) {
    const prior = this.intents.get(operationId)
    if (!prior || prior.actor !== actor) {
      return {
        contract: 'cordisx.platform-continuation-result/v1',
        state: 'unknown',
        operationId,
      }
    }
    return prior.result
  }

  async start(actor, input) {
    assert.ok(request(input))
    const key = input.operationId
    const prior = this.intents.get(key)
    if (prior) {
      if (prior.actor !== actor || JSON.stringify(prior.input) !== JSON.stringify(input)) {
        return {
          contract: 'cordisx.platform-continuation-result/v1',
          state: 'rejected',
          operationId: key,
          code: 'OPERATION_ID_CONFLICT',
        }
      }
      return prior.result
    }
    const expected = this.#computeDisclosure(actor, {
      source: input.source,
      target: input.target,
      mode: input.mode,
      ...(input.settings ? { settings: input.settings } : {}),
    })
    if (!expected || expected.disclosureDigest !== input.disclosureDigest) {
      return {
        contract: 'cordisx.platform-continuation-result/v1',
        state: 'rejected',
        operationId: key,
        code: 'DISCLOSURE_STALE',
      }
    }
    if (expected.mode !== input.mode) {
      return {
        contract: 'cordisx.platform-continuation-result/v1',
        state: 'rejected',
        operationId: key,
        code: 'DISCLOSURE_MODE_MISMATCH',
      }
    }
    if (
      input.mode === 'linked'
      && input.historyCategories.some(cat => !expected.historyCategories.includes(cat))
    ) {
      return {
        contract: 'cordisx.platform-continuation-result/v1',
        state: 'rejected',
        operationId: key,
        code: 'HISTORY_CATEGORY_NOT_AUTHORIZED',
      }
    }
    const intent = {
      actor,
      input,
      result: {
        contract: 'cordisx.platform-continuation-result/v1',
        state: 'unknown',
        operationId: key,
      },
    }
    this.intents.set(key, intent)
    try {
      this.effects += 1
      const dest = await this.nativeCreate(input.settings)
      intent.result = {
        contract: 'cordisx.platform-continuation-result/v1',
        state: 'applied',
        operationId: key,
        destination: dest,
        ...(input.settings ? { settingsStatus: 'applied' } : {}),
      }
    } catch {
      intent.result = {
        contract: 'cordisx.platform-continuation-result/v1',
        state: 'unknown',
        operationId: key,
      }
    }
    assert.ok(result(intent.result))
    return intent.result
  }
}

const actorA = 'host-derived-actor'
const actorB = 'another-actor'
const appliedSession = { providerId: 'agy-local', remoteSessionId: 'new' }

const settingsHost = new ReferenceHost(async chosen => {
  assert.deepEqual(chosen, effort)
  return appliedSession
})
const selected = settingsHost.disclose(actorA, { ...previewRequest, settings: effort })
const requestWithEffort = { ...send, operationId: 'chosen-effort', disclosureDigest: selected.disclosureDigest }
assert.equal((await settingsHost.start(actorA, requestWithEffort)).state, 'rejected')
assert.equal(settingsHost.effects, 0)
assert.equal((await settingsHost.start(actorA, { ...requestWithEffort, settings: effort })).settingsStatus, 'applied')
assert.equal(settingsHost.reconcile(actorA, 'chosen-effort').settingsStatus, 'applied')
assert.equal(settingsHost.effects, 1)

const live = new ReferenceHost(async () => appliedSession)
const current = live.disclose(actorA, previewRequest)
const bound = { ...send, disclosureDigest: current.disclosureDigest }
const missingLookup = {
  contract: 'cordisx.platform-continuation-result/v1',
  state: 'unknown',
  operationId: bound.operationId,
}
assert.deepEqual(live.reconcile(actorA, bound.operationId), missingLookup)
const firstApplied = await live.start(actorA, bound)
assert.equal(firstApplied.state, 'applied')
assert.ok(result(firstApplied))
assert.equal((await live.start(actorA, bound)).state, 'applied')
assert.equal(live.effects, 1, 'replaying a single-use intent must not repeat native effects')
assert.equal(live.reconcile(actorA, bound.operationId).state, 'applied')
assert.deepEqual(live.reconcile(actorB, bound.operationId), missingLookup)
assert.equal(live.effects, 1)
assert.equal((await live.start(actorB, bound)).code, 'OPERATION_ID_CONFLICT')
assert.equal(
  (await live.start(actorA, { ...bound, historyCategories: ['tool'] })).code,
  'OPERATION_ID_CONFLICT',
)
assert.equal(live.effects, 1)

// A new operationId must not borrow a narrower disclosure digest for excluded categories or modes.
const narrowed = new ReferenceHost(async () => appliedSession)
narrowed.allowedCategories = ['user-text']
const userTextOnly = narrowed.disclose(actorA, previewRequest)
const borrowTool = await narrowed.start(actorA, {
  ...send,
  operationId: 'new-op-tool',
  historyCategories: ['tool'],
  disclosureDigest: userTextOnly.disclosureDigest,
})
assert.equal(borrowTool.code, 'HISTORY_CATEGORY_NOT_AUTHORIZED')
const borrowSuperset = await narrowed.start(actorA, {
  ...send,
  operationId: 'new-op-superset',
  historyCategories: ['user-text', 'tool'],
  disclosureDigest: userTextOnly.disclosureDigest,
})
assert.equal(borrowSuperset.code, 'HISTORY_CATEGORY_NOT_AUTHORIZED')
const borrowAssistant = await narrowed.start(actorA, {
  ...send,
  operationId: 'new-op-assistant',
  historyCategories: ['assistant-text'],
  disclosureDigest: userTextOnly.disclosureDigest,
})
assert.equal(borrowAssistant.code, 'HISTORY_CATEGORY_NOT_AUTHORIZED')
const mixModeToFork = await narrowed.start(actorA, {
  contract: 'cordisx.platform-continuation-request/v1',
  operationId: 'new-op-fork-with-linked-digest',
  source,
  target,
  mode: 'fork',
  disclosureDigest: userTextOnly.disclosureDigest,
})
assert.equal(mixModeToFork.code, 'DISCLOSURE_STALE')
assert.equal(narrowed.effects, 0, 'borrowed or mismatched disclosures must cause zero effects')

// Client-computable hashes cannot authorize continuation.
const forgedHost = new ReferenceHost(async () => appliedSession)
const publicBody = {
  contract: 'cordisx.platform-continuation-disclosure/v1',
  source,
  target,
  mode: 'linked',
  logicalConversationId: 'logical',
  expectedRevision: 0,
  destination: { ...forgedHost.destinationInfo },
  omitted: ['attachment', 'raw-reasoning', 'encrypted-reasoning'],
  handoff: 'none',
  targetProviderMayReceive: true,
  historyCategories: ['user-text', 'assistant-text'],
}
const clientForgedDigest = clientSha256([
  actorA,
  publicBody,
  forgedHost.sourceVersion,
  forgedHost.permissionVersion,
])
assert.equal(
  (await forgedHost.start(actorA, {
    ...send,
    operationId: 'forged-client-digest',
    disclosureDigest: clientForgedDigest,
  })).code,
  'DISCLOSURE_STALE',
)
assert.equal(forgedHost.effects, 0)

// Changes to actor, source, target, permissions, or destination labels/IDs invalidate disclosures.
const driftHost = new ReferenceHost(async () => appliedSession)
const issuedForA = driftHost.disclose(actorA, previewRequest)
assert.equal(
  (await driftHost.start(actorB, {
    ...send,
    operationId: 'wrong-actor',
    disclosureDigest: issuedForA.disclosureDigest,
  })).code,
  'DISCLOSURE_STALE',
)
assert.equal(
  (await driftHost.start(actorA, {
    ...send,
    operationId: 'wrong-source',
    source: { providerId: 'codex-service', remoteSessionId: 'other-source' },
    disclosureDigest: issuedForA.disclosureDigest,
  })).code,
  'DISCLOSURE_STALE',
)
assert.equal(
  (await driftHost.start(actorA, {
    ...send,
    operationId: 'wrong-target',
    target: { providerId: 'agy-local', modelId: 'other-model' },
    disclosureDigest: issuedForA.disclosureDigest,
  })).code,
  'DISCLOSURE_STALE',
)
driftHost.destinationInfo = { ...driftHost.destinationInfo, serviceLabel: 'Relabeled AGY' }
assert.equal(
  (await driftHost.start(actorA, {
    ...send,
    operationId: 'label-drift',
    disclosureDigest: issuedForA.disclosureDigest,
  })).code,
  'DISCLOSURE_STALE',
)
const freshAfterLabel = driftHost.disclose(actorA, previewRequest)
driftHost.permissionVersion = 'perm-v2'
assert.equal(
  (await driftHost.start(actorA, {
    ...send,
    operationId: 'permission-drift',
    disclosureDigest: freshAfterLabel.disclosureDigest,
  })).code,
  'DISCLOSURE_STALE',
)
driftHost.sourceVersion = 'v2'
assert.equal(
  (await driftHost.start(actorA, {
    ...send,
    operationId: 'source-drift',
    disclosureDigest: freshAfterLabel.disclosureDigest,
  })).code,
  'DISCLOSURE_STALE',
)
assert.equal(driftHost.effects, 0, 'invalidated disclosures must produce zero native effects')

// Fork path succeeds only with a matching fork disclosure and cannot authorize linked requests.
const forkHost = new ReferenceHost(async () => appliedSession)
const forkDisclosure = forkHost.disclose(actorA, { ...previewRequest, mode: 'fork' })
assert.equal(forkDisclosure.mode, 'fork')
assert.equal(forkDisclosure.inheritsHistory, true)
assert.equal(
  (await forkHost.start(actorA, {
    ...send,
    operationId: 'linked-with-fork-digest',
    disclosureDigest: forkDisclosure.disclosureDigest,
  })).code,
  'DISCLOSURE_STALE',
)
const forkApplied = await forkHost.start(actorA, {
  contract: 'cordisx.platform-continuation-request/v1',
  operationId: 'valid-fork',
  source,
  target,
  mode: 'fork',
  disclosureDigest: forkDisclosure.disclosureDigest,
})
assert.equal(forkApplied.state, 'applied')
assert.equal(forkHost.effects, 1)

// Unknown outcomes fail closed and never retry automatically.
const failing = new ReferenceHost(async () => {
  throw new Error('timeout')
})
const failingDigest = failing.disclose(actorA, previewRequest).disclosureDigest
const failingBound = { ...send, operationId: 'unknown', disclosureDigest: failingDigest }
assert.equal((await failing.start(actorA, failingBound)).state, 'unknown')
assert.equal((await failing.start(actorA, failingBound)).state, 'unknown')
assert.equal(failing.reconcile(actorA, 'unknown').state, 'unknown')
assert.equal(failing.effects, 1, 'an unknown outcome is never retried automatically')
failing.sourceVersion = 'v2'
assert.equal(
  (await failing.start(actorA, { ...failingBound, operationId: 'next' })).code,
  'DISCLOSURE_STALE',
)

const meta = await read('package.json')
assert.deepEqual(meta.exports['./platform-conversation-continuation/v1'], {
  types: './types/platform-conversation-continuation.v1.d.ts',
})
assert.ok(meta.files.includes('types/platform-conversation-continuation.v1.d.ts'))
console.log(
  'Platform conversation continuation v1: closed identities, disclosure binding and single-use intents passed.',
)
