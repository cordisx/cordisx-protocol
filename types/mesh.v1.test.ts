import type {
  MeshControlDirection,
  MeshCredentialTier,
  MeshDelegatedRouteHop,
  MeshDesiredCore,
  MeshDesiredModelService,
  MeshDesiredPlugin,
  MeshDesiredRuntime,
  MeshDesiredStatePatch,
  MeshEndpoint,
  MeshHeartbeatRequest,
  MeshHeartbeatResponse,
  MeshInvitePayload,
  MeshLocalOnlyFence,
  MeshNodeCapabilities,
  MeshNodeDescriptor,
  MeshNodeHealth,
  MeshNodeSelector,
  MeshPairJoinRequest,
  MeshPairJoinResponse,
  MeshPeerLinkPolicy,
  MeshPrincipalAssertion,
  MeshRequestSignaturePayload,
  MeshRolloutPolicy,
  MeshStatusResponse,
  MeshTaskCreateRequest,
  MeshTaskListRequest,
  MeshTaskReadRequest,
  MeshTaskTurnRequest,
  MeshVersionVector,
  MeshZoneId,
  MeshZoneSummary,
  PeerMembershipPatch,
  PeerRevocationRecord,
  ReconcileFailureEvent,
  WrappedPeerSecret,
} from './mesh.v1.js'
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
  isValidMeshNodeDescriptor,
  isValidMeshPeerLinkPolicy,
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
} from './mesh.v1.js'

MESH_PROTOCOL_CONTRACT satisfies 'cordisx.mesh/v1'
MESH_SCHEMA_VERSION satisfies 'mesh/v1'
MESH_REPLAY_WINDOW_MS satisfies 60000
MESH_HTTP_HEADERS.signature satisfies 'X-CordisX-Mesh-Sig'
MESH_CREDENTIAL_TIERS satisfies readonly MeshCredentialTier[]
MESH_LOCAL_ONLY_FENCE satisfies MeshLocalOnlyFence

const endpoint = {
  transport: 'tailscale',
  url: 'https://mac-local.ts.net:3742',
  priority: 10,
} satisfies MeshEndpoint

const capabilities = {
  os: 'darwin',
  arch: 'arm64',
  hasDesktopUi: true,
  installedRuntimes: [{ runtime: 'codex', version: '0.42.0', available: true }],
  supportedTransports: ['https', 'tailscale'],
} satisfies MeshNodeCapabilities

const health: MeshNodeHealth = 'healthy'

const descriptor = {
  schemaVersion: 'mesh/v1',
  meshId: 'mesh_7f3a9c12e4b0',
  nodeId: 'node_0123456789abcdef01234567',
  displayName: 'mac-local',
  publicKey: 'ed25519:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
  cordisxVersion: '1.1.0',
  groups: ['mac-local', 'dev'],
  tags: { region: 'local' },
  capabilities,
  endpoints: [endpoint],
  activeSessionCount: 1,
  health,
  observedStateHash: 'a'.repeat(64),
  lastSeenHlc: '1765632000000:0001:node_0123456789abcdef01234567',
} satisfies MeshNodeDescriptor

const selector = {
  os: ['darwin'],
  arch: ['arm64'],
  groups: ['mac-local'],
  requiresDesktopUi: true,
} satisfies MeshNodeSelector

matchesMeshNodeSelector(descriptor, selector) satisfies boolean

const hlc = formatMeshHlc({
  wallMs: 1765632000000,
  logical: 1,
  nodeId: descriptor.nodeId,
})
isValidMeshHlc(hlc) satisfies boolean
parseMeshHlc(hlc)?.logical satisfies number | undefined
compareMeshHlc(hlc, hlc) satisfies -1 | 0 | 1
isMeshHlcWithinReplayWindow(hlc, 1765632005000) satisfies boolean

const signingInput = {
  method: 'POST',
  pathAndQuery: '/mesh/v1/gossip/heartbeat',
  bodySha256: 'b'.repeat(64),
  hlc,
  nonce: 'nonce_12345678',
} satisfies MeshRequestSignaturePayload
buildMeshRequestSigningPayload(signingInput) satisfies string

const assertion = {
  version: 1,
  meshId: descriptor.meshId,
  originNodeId: descriptor.nodeId,
  principalKind: 'guest',
  role: 'viewer',
  guestScope: {
    shareId: 'share_1',
    providerId: formatMeshProviderId(descriptor.nodeId, 'codex'),
    remoteSessionId: 'sess_1',
    allowLiveStream: true,
  },
  issuedAtMs: 1765632000000,
  expiresAtMs: 1765632060000,
  originSignature: 'A'.repeat(64),
} satisfies MeshPrincipalAssertion

validateMeshPrincipalAssertion(assertion).ok satisfies boolean
canMeshPrincipalPerform(assertion, 'session.read', {
  providerId: formatMeshProviderId(descriptor.nodeId, 'codex'),
  remoteSessionId: 'sess_1',
}) satisfies boolean
parseMeshProviderId(formatMeshProviderId(descriptor.nodeId, 'codex'))?.nodeId satisfies string | undefined

const rollout = {
  stages: [{ group: 'dev', minBakeMs: 300000 }],
  haltOnFailure: true,
} satisfies MeshRolloutPolicy

const desiredCore = {
  release: { channel: 'pinned', pinnedVersion: '1.1.0', rolloutPolicy: rollout },
} satisfies MeshDesiredCore

const desiredRuntime = {
  id: 'agy',
  enabled: true,
  installStrategy: 'managed',
  selector,
} satisfies MeshDesiredRuntime

const desiredPlugin = {
  pluginId: '@cordisx/plugin-conversations',
  source: { kind: 'marketplace', ref: '@cordisx/plugin-conversations', sourceId: 'official' },
  targetVersion: '^1.0.0',
  enabled: true,
} satisfies MeshDesiredPlugin

const wrapped = {
  epoch: 1,
  alg: 'x25519-xchacha20poly1305',
  ephemeralPubKey: 'B'.repeat(44),
  nonce: 'C'.repeat(32),
  ciphertext: 'D'.repeat(64),
} satisfies WrappedPeerSecret

const desiredModel = {
  id: 'openai-primary',
  kind: 'model-service',
  displayName: 'OpenAI Primary',
  baseUrl: 'https://api.openai.com/v1',
  protocols: ['openai-responses'],
  enabled: true,
  credentialPolicy: {
    tier: 'e2e-encrypted-sync',
    originNodeId: descriptor.nodeId,
    wrappedSecrets: { [descriptor.nodeId]: wrapped },
  },
} satisfies MeshDesiredModelService

const versionVector = { [descriptor.nodeId]: 4 } satisfies MeshVersionVector

const patch = {
  schemaVersion: 'mesh/v1',
  patchId: 'c'.repeat(64),
  meshId: descriptor.meshId,
  scope: 'group:dev',
  domain: 'plugins',
  hlc,
  versionVector,
  ops: [{ op: 'set', path: '/plugins/conversations/enabled', value: true }],
  signer: { nodeId: descriptor.nodeId, principalId: 'owner', role: 'admin' },
  signature: 'A'.repeat(64),
} satisfies MeshDesiredStatePatch

isValidMeshNodeDescriptor(descriptor) satisfies boolean
isValidMeshDesiredStatePatch(patch) satisfies boolean
parseMeshConfigScope(patch.scope)?.layer satisfies 'mesh-default' | 'group' | 'node' | undefined
isLocalOnlyMeshPath('/webAccess/port') satisfies boolean

declare const invite: MeshInvitePayload
declare const membershipPatch: PeerMembershipPatch
declare const revocation: PeerRevocationRecord
declare const failureEvent: ReconcileFailureEvent
declare const pairReq: MeshPairJoinRequest
declare const pairRes: MeshPairJoinResponse
declare const hbReq: MeshHeartbeatRequest
declare const hbRes: MeshHeartbeatResponse
declare const listReq: MeshTaskListRequest
declare const readReq: MeshTaskReadRequest
declare const createReq: MeshTaskCreateRequest
declare const turnReq: MeshTaskTurnRequest
declare const statusRes: MeshStatusResponse

void [
  desiredCore,
  desiredRuntime,
  desiredPlugin,
  desiredModel,
  invite,
  membershipPatch,
  revocation,
  failureEvent,
  pairReq,
  pairRes,
  hbReq,
  hbRes,
  listReq,
  readReq,
  createReq,
  turnReq,
  statusRes,
]

// @ts-expect-error invalid credential tier rejected
const invalidTier: MeshCredentialTier = 'tier-a-proxy'
void invalidTier

// @ts-expect-error descriptor fields are readonly
descriptor.health = 'offline'

MESH_DEFAULT_MAX_DELEGATED_HOPS satisfies 4
MESH_CONTROL_DIRECTIONS satisfies readonly MeshControlDirection[]
void MESH_EXPORT_SCOPE_CATEGORIES

const workZone: MeshZoneId = 'zone:work'
const personalZone: MeshZoneId = 'zone:personal'

const personalLinkPolicy = {
  zoneId: personalZone,
  controlDirection: 'manage-outbound',
  exportScopes: [personalZone],
  relayMembership: false,
  exportCategories: ['sessions', 'workspaces'],
  maxDelegatedHops: 0,
} satisfies MeshPeerLinkPolicy

const workZoneSummary = {
  zoneId: workZone,
  displayName: 'Work',
  meshId: descriptor.meshId,
  peerCount: 3,
  activePeerCount: 3,
  versionVector,
} satisfies MeshZoneSummary

const delegatedHop = {
  nodeId: descriptor.nodeId,
  zoneId: workZone,
  forwardedAtMs: 1765632005000,
  signature: 'A'.repeat(64),
} satisfies MeshDelegatedRouteHop

isValidMeshZoneId(workZone) satisfies boolean
isValidMeshPeerLinkPolicy(personalLinkPolicy) satisfies boolean
canMeshEdgeRelayMembership(workZone, personalLinkPolicy, personalZone) satisfies boolean
canMeshEdgeExportScope([personalZone], personalLinkPolicy) satisfies boolean
canMeshEdgeControl('manage-outbound', 'inbound.manage') satisfies boolean
validateMeshDelegatedRoute([delegatedHop], workZone, 2).ok satisfies boolean

void [workZoneSummary]

// @ts-expect-error invalid control direction rejected
const invalidDirection: MeshControlDirection = 'unidirectional'
void invalidDirection

// @ts-expect-error zone id must carry zone: prefix
const invalidZone: MeshZoneId = 'work'
void invalidZone
