import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import Ajv from 'ajv/dist/2020.js'
import {
  buildMeshRequestSigningPayload,
  canMeshEdgeControl,
  canMeshEdgeExportScope,
  canMeshEdgeRelayMembership,
  canMeshPrincipalPerform,
  compareMeshHlc,
  formatMeshHlc,
  formatMeshProviderId,
  isLocalOnlyMeshPath,
  isMeshHlcWithinReplayWindow,
  isValidMeshDesiredStatePatch,
  isValidMeshHlc,
  isValidMeshId,
  isValidMeshNodeDescriptor,
  isValidMeshNodeId,
  isValidMeshPeerLinkPolicy,
  isValidMeshPublicKey,
  isValidMeshZoneId,
  matchesMeshNodeSelector,
  MESH_CONTROL_DIRECTIONS,
  MESH_CREDENTIAL_TIERS,
  MESH_DEFAULT_MAX_DELEGATED_HOPS,
  MESH_EXPORT_SCOPE_CATEGORIES,
  MESH_HTTP_HEADERS,
  MESH_LOCAL_ONLY_FENCE,
  MESH_PROTOCOL_CONTRACT,
  MESH_REPLAY_WINDOW_MS,
  MESH_SCHEMA_VERSION,
  parseMeshConfigScope,
  parseMeshHlc,
  parseMeshProviderId,
  validateMeshDelegatedRoute,
  validateMeshPrincipalAssertion,
} from '@cordisx/protocol/mesh/v1'

const loadJson = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'))

const ajv = new Ajv({ strict: true })
const commonSchema = await loadJson('../schemas/mesh-common.v1.schema.json')
const membershipSchema = await loadJson('../schemas/mesh-membership.v1.schema.json')
const desiredStateSchema = await loadJson('../schemas/mesh-desired-state.v1.schema.json')
const rpcSchema = await loadJson('../schemas/mesh-rpc.v1.schema.json')
const vectors = await loadJson('../test-vectors/mesh.v1.json')

for (const schema of [commonSchema, membershipSchema, desiredStateSchema, rpcSchema]) {
  ajv.addSchema(schema)
}

const getValidator = (schema, def) => {
  const validate = ajv.getSchema(`${schema.$id}#/$defs/${def}`)
  assert.ok(validate, `missing schema definition ${schema.$id}#/$defs/${def}`)
  return validate
}

const vNodeDescriptor = getValidator(commonSchema, 'nodeDescriptor')
const vPrincipalAssertion = getValidator(commonSchema, 'principalAssertion')
const vRequestSig = getValidator(commonSchema, 'requestSignaturePayload')
const vReconcileFailure = getValidator(commonSchema, 'reconcileFailureEvent')
const vPeerLinkPolicy = getValidator(commonSchema, 'peerLinkPolicy')
const vZoneSummary = getValidator(commonSchema, 'zoneSummary')
const vDelegatedRouteHop = getValidator(commonSchema, 'delegatedRouteHop')
const vInvite = getValidator(membershipSchema, 'invitePayload')
const vMembershipPatch = getValidator(membershipSchema, 'peerMembershipPatch')
const vRevocation = getValidator(membershipSchema, 'peerRevocationRecord')
const vLocalOnlyFence = getValidator(desiredStateSchema, 'localOnlyFence')
const vDesiredCore = getValidator(desiredStateSchema, 'desiredCore')
const vDesiredRuntime = getValidator(desiredStateSchema, 'desiredRuntime')
const vDesiredPlugin = getValidator(desiredStateSchema, 'desiredPlugin')
const vDesiredModel = getValidator(desiredStateSchema, 'desiredModelService')
const vDesiredPatch = getValidator(desiredStateSchema, 'desiredStatePatch')
const vPairJoinReq = getValidator(rpcSchema, 'pairJoinRequest')
const vPairJoinRes = getValidator(rpcSchema, 'pairJoinResponse')
const vHeartbeatReq = getValidator(rpcSchema, 'heartbeatRequest')
const vHeartbeatRes = getValidator(rpcSchema, 'heartbeatResponse')
const vTaskListReq = getValidator(rpcSchema, 'taskListRequest')
const vTaskListRes = getValidator(rpcSchema, 'taskListResponse')
const vTaskReadReq = getValidator(rpcSchema, 'taskReadRequest')
const vTaskCreateReq = getValidator(rpcSchema, 'taskCreateRequest')
const vTaskTurnReq = getValidator(rpcSchema, 'taskTurnRequest')
const vStatusRes = getValidator(rpcSchema, 'statusResponse')

// 1. Constants & identity helpers
assert.equal(MESH_PROTOCOL_CONTRACT, 'cordisx.mesh/v1')
assert.equal(MESH_SCHEMA_VERSION, 'mesh/v1')
assert.equal(MESH_REPLAY_WINDOW_MS, 60_000)
assert.equal(MESH_HTTP_HEADERS.signature, 'X-CordisX-Mesh-Sig')
assert.deepEqual([...MESH_CREDENTIAL_TIERS], ['zero-secret-proxy', 'e2e-encrypted-sync', 'local-only'])
assert.equal(vLocalOnlyFence(MESH_LOCAL_ONLY_FENCE), true, JSON.stringify(vLocalOnlyFence.errors))
assert.equal(isValidMeshNodeId('node_0123456789abcdef01234567'), true)
assert.equal(isValidMeshNodeId('node_short'), false)
assert.equal(isValidMeshId('mesh_7f3a9c12e4b0'), true)
assert.equal(isValidMeshId('bad'), false)
assert.equal(isValidMeshPublicKey('ed25519:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA='), true)
assert.equal(isValidMeshPublicKey('rsa:AAAA'), false)

// 2. Valid schema documents from test vectors
const docs = vectors.validDocuments
assert.equal(vNodeDescriptor(docs.nodeDescriptor), true, JSON.stringify(vNodeDescriptor.errors))
assert.equal(isValidMeshNodeDescriptor(docs.nodeDescriptor), true)
assert.equal(vInvite(docs.invitePayload), true, JSON.stringify(vInvite.errors))
assert.equal(vMembershipPatch(docs.peerMembershipPatch), true, JSON.stringify(vMembershipPatch.errors))
assert.equal(vRevocation(docs.peerRevocationRecord), true, JSON.stringify(vRevocation.errors))
assert.equal(vDesiredCore(docs.desiredCore), true, JSON.stringify(vDesiredCore.errors))
assert.equal(vDesiredRuntime(docs.desiredRuntime), true, JSON.stringify(vDesiredRuntime.errors))
assert.equal(vDesiredPlugin(docs.desiredPlugin), true, JSON.stringify(vDesiredPlugin.errors))
assert.equal(vDesiredModel(docs.desiredModelService), true, JSON.stringify(vDesiredModel.errors))
assert.equal(vDesiredPatch(docs.desiredStatePatch), true, JSON.stringify(vDesiredPatch.errors))
assert.equal(isValidMeshDesiredStatePatch(docs.desiredStatePatch), true)
assert.equal(vReconcileFailure(docs.reconcileFailureEvent), true, JSON.stringify(vReconcileFailure.errors))

// 3. Invalid schema cases (fail-closed)
assert.equal(vDesiredCore({ release: { channel: 'pinned' } }), false) // missing pinnedVersion
assert.equal(
  vDesiredModel({
    ...docs.desiredModelService,
    credentialPolicy: {
      tier: 'zero-secret-proxy',
      originNodeId: docs.nodeDescriptor.nodeId,
      wrappedSecrets: docs.desiredModelService.credentialPolicy.wrappedSecrets,
    },
  }),
  false,
) // wrappedSecrets forbidden on zero-secret-proxy
assert.equal(
  vDesiredModel({
    ...docs.desiredModelService,
    credentialPolicy: {
      tier: 'local-only',
      originNodeId: docs.nodeDescriptor.nodeId,
      wrappedSecrets: docs.desiredModelService.credentialPolicy.wrappedSecrets,
    },
  }),
  false,
) // wrappedSecrets forbidden on local-only
assert.equal(
  vDesiredPatch({
    ...docs.desiredStatePatch,
    ops: [{ op: 'delete', path: '/plugins/demo', value: true }],
  }),
  false,
) // delete op must not carry value
assert.equal(
  vDesiredPatch({
    ...docs.desiredStatePatch,
    signer: { ...docs.desiredStatePatch.signer, role: 'member' },
  }),
  false,
) // non-admin cannot sign desired-state patches
assert.equal(
  vDesiredPatch({
    ...docs.desiredStatePatch,
    scope: 'local-only',
  }),
  false,
) // local-only scope is never replicated
assert.equal(
  vNodeDescriptor(JSON.parse(JSON.stringify(docs.nodeDescriptor).replace('"owner":"alice"', '"__proto__":"x"'))),
  false,
)

// 4. Canonical request signing payload determinism & failure cases
for (const entry of vectors.signingPayloads) {
  assert.equal(vRequestSig(entry.input), true, JSON.stringify(vRequestSig.errors))
  assert.equal(buildMeshRequestSigningPayload(entry.input), entry.expected)
}
assert.throws(
  () => buildMeshRequestSigningPayload({ ...vectors.signingPayloads[0].input, method: 'post' }),
  TypeError,
)
assert.throws(
  () => buildMeshRequestSigningPayload({ ...vectors.signingPayloads[0].input, pathAndQuery: 'mesh/v1/no-slash' }),
  TypeError,
)
assert.throws(
  () => buildMeshRequestSigningPayload({ ...vectors.signingPayloads[0].input, pathAndQuery: '/mesh/v1\ninjected' }),
  TypeError,
)
assert.throws(
  () => buildMeshRequestSigningPayload({ ...vectors.signingPayloads[0].input, bodySha256: 'UPPER'.padEnd(64, 'a') }),
  TypeError,
)
assert.throws(
  () => buildMeshRequestSigningPayload({ ...vectors.signingPayloads[0].input, nonce: 'short' }),
  TypeError,
)

// 5. HLC parsing, formatting, ordering, and replay window
for (let i = 0; i < vectors.hlcOrdering.length; i += 1) {
  const current = vectors.hlcOrdering[i]
  assert.equal(isValidMeshHlc(current), true)
  const parsed = parseMeshHlc(current)
  assert.ok(parsed)
  assert.equal(formatMeshHlc(parsed), current)
  assert.equal(compareMeshHlc(current, current), 0)
  if (i > 0) {
    assert.equal(compareMeshHlc(vectors.hlcOrdering[i - 1], current), -1)
    assert.equal(compareMeshHlc(current, vectors.hlcOrdering[i - 1]), 1)
  }
}
assert.equal(isValidMeshHlc('123:0000:node_0123456789abcdef01234567'), false)
assert.throws(() => compareMeshHlc('bad', vectors.hlcOrdering[0]), TypeError)
assert.equal(isMeshHlcWithinReplayWindow(vectors.hlcOrdering[1], 1765632060000), true)
assert.equal(isMeshHlcWithinReplayWindow(vectors.hlcOrdering[1], 1765632060001), false)

// 6. MeshNodeSelector edge cases
for (const tc of vectors.selectorCases) {
  assert.equal(matchesMeshNodeSelector(tc.node, tc.selector), tc.expected, tc.name)
}
assert.equal(matchesMeshNodeSelector(docs.nodeDescriptor, { arch: ['x64'] }), false)
assert.equal(matchesMeshNodeSelector(docs.nodeDescriptor, { os: [] }), false)
assert.equal(
  matchesMeshNodeSelector(docs.nodeDescriptor.capabilities, { os: ['darwin'], requiresDesktopUi: true }),
  true,
)

// 7. MeshPrincipalAssertion edge cases & RBAC matrix
const baseAssertion = {
  version: 1,
  meshId: docs.nodeDescriptor.meshId,
  originNodeId: docs.nodeDescriptor.nodeId,
  issuedAtMs: 1765632000000,
  expiresAtMs: 1765632060000,
  originSignature: 'A'.repeat(64),
}
const ownerAssertion = { ...baseAssertion, principalKind: 'owner', role: 'admin' }
const memberAssertion = { ...baseAssertion, principalKind: 'member', accountId: 'acc_member', role: 'member' }
const viewerAssertion = { ...baseAssertion, principalKind: 'member', accountId: 'acc_viewer', role: 'viewer' }
const scopedProviderId = formatMeshProviderId(docs.nodeDescriptor.nodeId, 'codex')
const guestAssertion = {
  ...baseAssertion,
  principalKind: 'guest',
  role: 'viewer',
  guestScope: {
    shareId: 'share_1',
    providerId: scopedProviderId,
    remoteSessionId: 'sess_42',
    allowLiveStream: true,
  },
}
const guestNoStreamAssertion = {
  ...guestAssertion,
  guestScope: { ...guestAssertion.guestScope, allowLiveStream: false },
}

for (const valid of [ownerAssertion, memberAssertion, viewerAssertion, guestAssertion]) {
  assert.equal(vPrincipalAssertion(valid), true, JSON.stringify(vPrincipalAssertion.errors))
  assert.equal(
    validateMeshPrincipalAssertion(valid, { nowMs: 1765632030000, expectedMeshId: docs.nodeDescriptor.meshId }).ok,
    true,
  )
}

// Invalid assertions
assert.equal(vPrincipalAssertion({ ...ownerAssertion, role: 'viewer' }), false)
assert.equal(validateMeshPrincipalAssertion({ ...ownerAssertion, role: 'viewer' }).ok, false)
assert.equal(vPrincipalAssertion({ ...memberAssertion, accountId: undefined }), false)
assert.equal(validateMeshPrincipalAssertion({ ...memberAssertion, accountId: undefined }).ok, false)
assert.equal(vPrincipalAssertion({ ...guestAssertion, guestScope: undefined }), false)
assert.equal(vPrincipalAssertion({ ...guestAssertion, role: 'member' }), false)
assert.equal(validateMeshPrincipalAssertion(ownerAssertion, { nowMs: 1765632070000 }).ok, false) // expired
assert.equal(
  validateMeshPrincipalAssertion({ ...ownerAssertion, expiresAtMs: ownerAssertion.issuedAtMs + 120_000 }).ok,
  false,
) // TTL > 60s
assert.equal(validateMeshPrincipalAssertion(ownerAssertion, { expectedMeshId: 'mesh_other12345' }).ok, false)

// RBAC matrix verification
assert.equal(canMeshPrincipalPerform(ownerAssertion, 'desired-state.mutate'), true)
assert.equal(canMeshPrincipalPerform(ownerAssertion, 'peer.manage'), true)
assert.equal(canMeshPrincipalPerform(memberAssertion, 'session.write'), true)
assert.equal(canMeshPrincipalPerform(memberAssertion, 'desired-state.mutate'), false)
assert.equal(canMeshPrincipalPerform(viewerAssertion, 'session.read'), true)
assert.equal(canMeshPrincipalPerform(viewerAssertion, 'session.write'), false)
assert.equal(canMeshPrincipalPerform(guestAssertion, 'mesh.view'), false)
assert.equal(canMeshPrincipalPerform(guestAssertion, 'session.list'), false)
assert.equal(
  canMeshPrincipalPerform(guestAssertion, 'session.read', { providerId: scopedProviderId, remoteSessionId: 'sess_42' }),
  true,
)
assert.equal(
  canMeshPrincipalPerform(guestAssertion, 'session.read', { providerId: scopedProviderId, remoteSessionId: 'sess_99' }),
  false,
)
assert.equal(
  canMeshPrincipalPerform(guestAssertion, 'session.stream', {
    providerId: scopedProviderId,
    remoteSessionId: 'sess_42',
  }),
  true,
)
assert.equal(
  canMeshPrincipalPerform(guestNoStreamAssertion, 'session.stream', {
    providerId: scopedProviderId,
    remoteSessionId: 'sess_42',
  }),
  false,
)

// 8. 4-layer config scope & local-only fence & provider ID helpers
assert.deepEqual(parseMeshConfigScope('mesh-default'), { layer: 'mesh-default' })
assert.deepEqual(parseMeshConfigScope('group:prod-bot'), { layer: 'group', group: 'prod-bot' })
assert.deepEqual(parseMeshConfigScope(`node:${docs.nodeDescriptor.nodeId}`), {
  layer: 'node',
  nodeId: docs.nodeDescriptor.nodeId,
})
assert.equal(parseMeshConfigScope('local-only'), null)
assert.equal(isLocalOnlyMeshPath('/webAccess/port'), true)
assert.equal(isLocalOnlyMeshPath('/webAccess/bindHost'), true)
assert.equal(isLocalOnlyMeshPath('/identity/key'), true)
assert.equal(isLocalOnlyMeshPath('/plugins/conversations/rendererConfig/theme'), false)
assert.equal(
  isValidMeshDesiredStatePatch({
    ...docs.desiredStatePatch,
    ops: [{ op: 'set', path: '/webAccess/port', value: 3742 }],
  }),
  false,
)
assert.deepEqual(parseMeshProviderId(scopedProviderId), {
  nodeId: docs.nodeDescriptor.nodeId,
  remoteProviderId: 'codex',
})
assert.equal(parseMeshProviderId('local-codex'), null)

// 9. Phase 1 RPC envelopes
assert.equal(
  vPairJoinReq({
    schemaVersion: 'mesh/v1',
    invite: docs.invitePayload,
    joiner: docs.peerMembershipPatch.node,
    proofOfPossession: 'A'.repeat(64),
  }),
  true,
)
assert.equal(
  vPairJoinRes({
    schemaVersion: 'mesh/v1',
    ok: true,
    meshId: docs.nodeDescriptor.meshId,
    membershipPatch: docs.peerMembershipPatch,
    peers: [docs.nodeDescriptor],
    revocations: [docs.peerRevocationRecord],
  }),
  true,
)
assert.equal(
  vHeartbeatReq({
    schemaVersion: 'mesh/v1',
    sender: docs.nodeDescriptor,
    versionVector: { [docs.nodeDescriptor.nodeId]: 5 },
    stateMerkleRoot: 'a'.repeat(64),
    reconcileFailures: [docs.reconcileFailureEvent],
  }),
  true,
)
assert.equal(
  vHeartbeatRes({
    schemaVersion: 'mesh/v1',
    ok: true,
    responder: docs.peerMembershipPatch.node,
    versionVector: { [docs.nodeDescriptor.nodeId]: 5 },
    stateMerkleRoot: 'a'.repeat(64),
  }),
  true,
)
assert.equal(vTaskListReq({ schemaVersion: 'mesh/v1', assertion: memberAssertion, limit: 50 }), true)
assert.equal(
  vTaskListRes({
    schemaVersion: 'mesh/v1',
    ok: true,
    nodeId: docs.nodeDescriptor.nodeId,
    sessions: [
      {
        providerId: scopedProviderId,
        remoteSessionId: 'sess_42',
        hostId: docs.nodeDescriptor.nodeId,
        runtimeId: 'codex',
        status: 'running',
        updatedAt: '2026-12-13T12:00:00Z',
      },
    ],
  }),
  true,
)
assert.equal(
  vTaskReadReq({
    schemaVersion: 'mesh/v1',
    assertion: guestAssertion,
    providerId: scopedProviderId,
    remoteSessionId: 'sess_42',
  }),
  true,
)
assert.equal(
  vTaskCreateReq({
    schemaVersion: 'mesh/v1',
    assertion: memberAssertion,
    providerId: 'codex',
    prompt: 'Run tests',
  }),
  true,
)
assert.equal(
  vTaskTurnReq({
    schemaVersion: 'mesh/v1',
    assertion: memberAssertion,
    providerId: 'codex',
    remoteSessionId: 'sess_42',
    action: 'interrupt',
  }),
  true,
)
assert.equal(
  vTaskTurnReq({
    schemaVersion: 'mesh/v1',
    assertion: memberAssertion,
    providerId: 'codex',
    remoteSessionId: 'sess_42',
    action: 'send',
  }),
  false,
) // send requires prompt
assert.equal(
  vStatusRes({
    schemaVersion: 'mesh/v1',
    ok: true,
    meshId: docs.nodeDescriptor.meshId,
    self: docs.nodeDescriptor,
    peers: [docs.peerMembershipPatch.node],
    revokedNodeIds: [],
    versionVector: { [docs.nodeDescriptor.nodeId]: 5 },
  }),
  true,
)

// 10. Trust Zones, Directed Link Policy, Scoped Export & Delegated Subtree Routing
assert.equal(MESH_DEFAULT_MAX_DELEGATED_HOPS, 4)
assert.deepEqual([...MESH_CONTROL_DIRECTIONS], ['mutual', 'manage-outbound', 'managed-inbound', 'observe-only'])
assert.deepEqual([...MESH_EXPORT_SCOPE_CATEGORIES], ['sessions', 'workspaces', 'config', 'plugins', 'models'])
assert.equal(isValidMeshZoneId('zone:work'), true)
assert.equal(isValidMeshZoneId('zone:personal'), true)
assert.equal(isValidMeshZoneId('work'), false)
assert.equal(isValidMeshZoneId('zone:UPPER'), false)

assert.equal(vPeerLinkPolicy(docs.peerLinkPolicy), true, JSON.stringify(vPeerLinkPolicy.errors))
assert.equal(isValidMeshPeerLinkPolicy(docs.peerLinkPolicy), true)
assert.equal(vZoneSummary(docs.zoneSummary), true, JSON.stringify(vZoneSummary.errors))
assert.equal(vDelegatedRouteHop(docs.delegatedRouteHop), true, JSON.stringify(vDelegatedRouteHop.errors))

for (const tc of vectors.zoneIsolationCases.relayMembership) {
  assert.equal(
    canMeshEdgeRelayMembership(tc.sourceZoneId, tc.targetLinkPolicy, tc.targetPeerZoneId),
    tc.expected,
    tc.name,
  )
}

for (const tc of vectors.zoneIsolationCases.exportScopes) {
  assert.equal(canMeshEdgeExportScope(tc.itemZones, tc.edgeLinkPolicy), tc.expected, tc.name)
}
// Misconfigured exportScopes naming a foreign zone must still fail closed
assert.equal(
  canMeshEdgeExportScope(['zone:work'], {
    zoneId: 'zone:personal',
    controlDirection: 'manage-outbound',
    exportScopes: ['zone:work', 'zone:personal'],
    relayMembership: false,
  }),
  false,
)
// Sub-scope matching within owning zone
assert.equal(
  canMeshEdgeExportScope(['zone:personal', 'sessions:home'], {
    zoneId: 'zone:personal',
    controlDirection: 'manage-outbound',
    exportScopes: ['sessions:home'],
    relayMembership: false,
  }),
  true,
)
assert.equal(
  canMeshEdgeExportScope(['zone:personal', 'sessions:private'], {
    zoneId: 'zone:personal',
    controlDirection: 'manage-outbound',
    exportScopes: ['sessions:home'],
    relayMembership: false,
  }),
  false,
)

// Directed control matrix
assert.equal(canMeshEdgeControl('mutual', 'outbound.manage'), true)
assert.equal(canMeshEdgeControl('mutual', 'inbound.manage'), true)
assert.equal(canMeshEdgeControl('manage-outbound', 'outbound.manage'), true)
assert.equal(canMeshEdgeControl('manage-outbound', 'outbound.observe'), true)
assert.equal(canMeshEdgeControl('manage-outbound', 'inbound.observe'), true)
assert.equal(canMeshEdgeControl('manage-outbound', 'inbound.manage'), false)
assert.equal(canMeshEdgeControl('managed-inbound', 'outbound.observe'), true)
assert.equal(canMeshEdgeControl('managed-inbound', 'outbound.manage'), false)
assert.equal(canMeshEdgeControl('managed-inbound', 'inbound.manage'), true)
assert.equal(canMeshEdgeControl('observe-only', 'outbound.observe'), true)
assert.equal(canMeshEdgeControl('observe-only', 'inbound.observe'), true)
assert.equal(canMeshEdgeControl('observe-only', 'outbound.manage'), false)
assert.equal(canMeshEdgeControl('observe-only', 'inbound.manage'), false)
assert.equal(canMeshEdgeControl('unknown', 'outbound.observe'), false)
assert.equal(canMeshEdgeControl('mutual', 'unknown'), false)

// Delegated subtree route validation (A -> B -> D within zone:work)
const hopB = docs.delegatedRouteHop
const hopD = {
  nodeId: 'node_111111111111111111111111',
  zoneId: 'zone:work',
  forwardedAtMs: 1765632016000,
  signature: 'B'.repeat(64),
}
const hopPersonal = {
  nodeId: 'node_222222222222222222222222',
  zoneId: 'zone:personal',
  forwardedAtMs: 1765632016000,
  signature: 'C'.repeat(64),
}
assert.deepEqual(validateMeshDelegatedRoute([hopB], 'zone:work'), { ok: true })
assert.deepEqual(validateMeshDelegatedRoute([hopB, hopD], 'zone:work', 2), { ok: true })
assert.equal(validateMeshDelegatedRoute([hopB, hopD], 'zone:work', 1).ok, false) // max-hops-exceeded
assert.equal(validateMeshDelegatedRoute([hopB, hopB], 'zone:work').ok, false) // route-loop
assert.equal(validateMeshDelegatedRoute([hopB, hopPersonal], 'zone:work').ok, false) // cross-zone-hop
assert.equal(validateMeshDelegatedRoute([], 'zone:work').ok, false) // empty-route

// Zone-extended backward-compatible envelopes
assert.equal(
  vNodeDescriptor({
    ...docs.nodeDescriptor,
    zoneId: 'zone:work',
    zoneIds: ['zone:work', 'zone:personal'],
  }),
  true,
)
assert.equal(
  isValidMeshNodeDescriptor({
    ...docs.nodeDescriptor,
    zoneId: 'zone:work',
    zoneIds: ['zone:work', 'zone:personal'],
  }),
  true,
)
assert.equal(
  vDesiredPatch({
    ...docs.desiredStatePatch,
    zoneId: 'zone:work',
  }),
  true,
)
assert.equal(
  isValidMeshDesiredStatePatch({
    ...docs.desiredStatePatch,
    zoneId: 'zone:work',
  }),
  true,
)
const delegatedAssertion = {
  ...ownerAssertion,
  zoneId: 'zone:work',
  delegatedRoute: [hopB],
}
assert.equal(vPrincipalAssertion(delegatedAssertion), true, JSON.stringify(vPrincipalAssertion.errors))
assert.equal(validateMeshPrincipalAssertion(delegatedAssertion, { expectedZoneId: 'zone:work' }).ok, true)
assert.equal(validateMeshPrincipalAssertion(delegatedAssertion, { expectedZoneId: 'zone:personal' }).ok, false)
assert.equal(
  vTaskCreateReq({
    schemaVersion: 'mesh/v1',
    assertion: delegatedAssertion,
    providerId: 'codex',
    prompt: 'Run work build via delegated manager B',
    zoneId: 'zone:work',
    delegatedRoute: [hopB],
  }),
  true,
)
assert.equal(
  vStatusRes({
    schemaVersion: 'mesh/v1',
    ok: true,
    meshId: docs.nodeDescriptor.meshId,
    self: { ...docs.nodeDescriptor, zoneIds: ['zone:work', 'zone:personal'] },
    peers: [docs.peerMembershipPatch.node],
    revokedNodeIds: [],
    versionVector: { [docs.nodeDescriptor.nodeId]: 5 },
    zoneId: 'zone:work',
    zones: [docs.zoneSummary],
    peerLinkPolicies: {
      [docs.peerMembershipPatch.node.nodeId]: docs.peerLinkPolicy,
    },
  }),
  true,
)

console.log('mesh/v1 conformance passed')
