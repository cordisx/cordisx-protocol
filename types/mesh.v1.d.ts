export declare const MESH_PROTOCOL_CONTRACT: 'cordisx.mesh/v1'
export declare const MESH_SCHEMA_VERSION: 'mesh/v1'
export declare const MESH_REPLAY_WINDOW_MS: 60000
export declare const MESH_PRINCIPAL_ASSERTION_TTL_MS: 60000
export declare const MESH_DEFAULT_MAX_DELEGATED_HOPS: 4

export type MeshZoneId = `zone:${string}`
export type MeshControlDirection = 'mutual' | 'manage-outbound' | 'managed-inbound' | 'observe-only'
export type MeshEdgeControlAction = 'outbound.observe' | 'outbound.manage' | 'inbound.observe' | 'inbound.manage'
export type MeshExportScopeCategory = 'sessions' | 'workspaces' | 'config' | 'plugins' | 'models'

export declare const MESH_CONTROL_DIRECTIONS: readonly MeshControlDirection[]
export declare const MESH_EXPORT_SCOPE_CATEGORIES: readonly MeshExportScopeCategory[]

export interface MeshPeerLinkPolicy {
  readonly zoneId: MeshZoneId
  readonly controlDirection: MeshControlDirection
  readonly exportScopes: readonly string[]
  readonly relayMembership: boolean
  readonly exportCategories?: readonly MeshExportScopeCategory[]
  readonly maxDelegatedHops?: number
}

export interface MeshZoneSummary {
  readonly zoneId: MeshZoneId
  readonly displayName?: string
  readonly meshId: string
  readonly peerCount: number
  readonly activePeerCount: number
  readonly versionVector: MeshVersionVector
}

export interface MeshDelegatedRouteHop {
  readonly nodeId: string
  readonly zoneId: MeshZoneId
  readonly forwardedAtMs: number
  readonly signature: string
}

export type MeshDelegatedRouteValidationResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly reason: string }

export declare const MESH_HTTP_HEADERS: Readonly<{
  node: 'X-CordisX-Mesh-Node'
  hlc: 'X-CordisX-Mesh-Hlc'
  nonce: 'X-CordisX-Mesh-Nonce'
  signature: 'X-CordisX-Mesh-Sig'
  principalAssertion: 'X-CordisX-Mesh-Principal'
}>

export type MeshOs = 'darwin' | 'linux' | 'win32'
export type MeshArch = 'arm64' | 'x64'
export type MeshRuntimeId = 'codex' | 'claude-code' | 'agy' | 'dsh' | 'aiden' | 'cli-proxy-api'
export type MeshTransport = 'https' | 'lan-http' | 'tailscale' | 'ssh-tunnel'
export type MeshNodeHealth = 'healthy' | 'degraded' | 'draining' | 'reconciling' | 'offline'
export type MeshHttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS'

export interface MeshInstalledRuntime {
  readonly runtime: MeshRuntimeId
  readonly version: string
  readonly available: boolean
}

export interface MeshNodeCapabilities {
  readonly os: MeshOs
  readonly arch: MeshArch
  readonly hasDesktopUi: boolean
  readonly installedRuntimes: readonly MeshInstalledRuntime[]
  readonly supportedTransports: readonly MeshTransport[]
}

export interface MeshEndpoint {
  readonly transport: MeshTransport
  readonly url: string
  readonly priority: number
}

export interface MeshNodeDescriptor {
  readonly schemaVersion: 'mesh/v1'
  readonly meshId: string
  readonly nodeId: string
  readonly displayName: string
  readonly publicKey: string
  readonly cordisxVersion: string
  readonly groups: readonly string[]
  readonly tags: Readonly<Record<string, string>>
  readonly capabilities: MeshNodeCapabilities
  readonly endpoints: readonly MeshEndpoint[]
  readonly activeSessionCount: number
  readonly health: MeshNodeHealth
  readonly observedStateHash: string
  readonly lastSeenHlc: string
  readonly zoneId?: MeshZoneId
  readonly zoneIds?: readonly MeshZoneId[]
}

export interface MeshInvitePayload {
  readonly schemaVersion: 'mesh/v1'
  readonly meshId: string
  readonly inviterNodeId: string
  readonly inviterPublicKey: string
  readonly inviterEndpoints: readonly MeshEndpoint[]
  readonly nonce: string
  readonly exp: number
  readonly defaultGroups: readonly string[]
  readonly signature: string
  readonly zoneId?: MeshZoneId
  readonly linkPolicy?: MeshPeerLinkPolicy
}

export interface PeerMembershipPatch {
  readonly schemaVersion: 'mesh/v1'
  readonly patchId: string
  readonly meshId: string
  readonly action: 'admit' | 'update'
  readonly node: MeshNodeDescriptor
  readonly inviteNonce?: string
  readonly hlc: string
  readonly signerNodeId: string
  readonly signerPrincipalId: string
  readonly signature: string
  readonly zoneId?: MeshZoneId
  readonly linkPolicy?: MeshPeerLinkPolicy
}

export interface PeerRevocationRecord {
  readonly schemaVersion: 'mesh/v1'
  readonly revocationId: string
  readonly meshId: string
  readonly revokedNodeId: string
  readonly revokedPublicKey: string
  readonly reason: string
  readonly hlc: string
  readonly revokedAtMs: number
  readonly signerNodeId: string
  readonly signerPrincipalId: string
  readonly signature: string
  readonly zoneId?: MeshZoneId
}

export type MeshPrincipalKind = 'owner' | 'member' | 'guest'
export type MeshPrincipalRole = 'admin' | 'member' | 'viewer'

export interface MeshGuestScope {
  readonly shareId: string
  readonly providerId: string
  readonly remoteSessionId: string
  readonly allowLiveStream: boolean
}

export interface MeshPrincipalAssertion {
  readonly version: 1
  readonly meshId: string
  readonly originNodeId: string
  readonly principalKind: MeshPrincipalKind
  readonly accountId?: string
  readonly role: MeshPrincipalRole
  readonly guestScope?: MeshGuestScope
  readonly issuedAtMs: number
  readonly expiresAtMs: number
  readonly originSignature: string
  readonly zoneId?: MeshZoneId
  readonly delegatedRoute?: readonly MeshDelegatedRouteHop[]
}

export interface MeshRequestSignaturePayload {
  readonly method: MeshHttpMethod
  readonly pathAndQuery: string
  readonly bodySha256: string
  readonly hlc: string
  readonly nonce: string
}

export interface MeshHlcParts {
  readonly wallMs: number
  readonly logical: number
  readonly nodeId: string
}

export interface MeshNodeSelector {
  readonly os?: readonly MeshOs[]
  readonly arch?: readonly MeshArch[]
  readonly groups?: readonly string[]
  readonly requiresDesktopUi?: boolean
}

export interface MeshRolloutStage {
  readonly group: string
  readonly minBakeMs: number
}

export interface MeshRolloutPolicy {
  readonly stages: readonly MeshRolloutStage[]
  readonly haltOnFailure: boolean
}

export type MeshReconcileStatus =
  | 'in-sync'
  | 'drifted'
  | 'waiting-canary'
  | 'deferred-active-sessions'
  | 'reconciling'
  | 'failed-rolled-back'
  | 'skipped-unsupported'

export interface ReconcileFailureEvent {
  readonly schemaVersion: 'mesh/v1'
  readonly meshId: string
  readonly nodeId: string
  readonly component: {
    readonly domain: 'core' | 'runtimes' | 'plugins' | 'modelServices'
    readonly id: string
  }
  readonly targetVersion: string
  readonly previousVersion: string
  readonly rolledBack: boolean
  readonly reason: string
  readonly diagnosticCode?: string
  readonly hlc: string
  readonly signature: string
}

export interface MeshDesiredCore {
  readonly release: {
    readonly channel: 'stable' | 'dev' | 'pinned'
    readonly pinnedVersion?: string
    readonly rolloutPolicy?: MeshRolloutPolicy
  }
  readonly webAccessTemplate?: {
    readonly enabled?: boolean
    readonly publicOriginPattern?: string
  }
  readonly auth?: {
    readonly providers?: Readonly<Record<string, Readonly<Record<string, unknown>>>>
  }
  readonly executionDefaults?: {
    readonly chatExecution?: Readonly<Record<string, unknown>>
    readonly chatCreation?: Readonly<Record<string, unknown>>
    readonly approvalReview?: Readonly<Record<string, unknown>>
  }
  readonly marketplaceSources?: readonly Readonly<Record<string, unknown>>[]
  readonly skills?: readonly string[]
}

export interface MeshDesiredRuntime {
  readonly id: MeshRuntimeId
  readonly enabled: boolean
  readonly targetVersion?: string
  readonly installStrategy?: 'managed' | 'detect-only'
  readonly selector?: MeshNodeSelector
  readonly runtimeConfig?: Readonly<Record<string, unknown>>
  readonly rolloutPolicy?: MeshRolloutPolicy
}

export type MeshDesiredRuntimeEntry = MeshDesiredRuntime

export type MeshConfigScope = 'mesh-default' | `group:${string}` | `node:${string}`

export interface MeshLocalOnlyFence {
  readonly scope: 'local-only'
  readonly replicated: false
  readonly blockedPaths: readonly string[]
}

export declare const MESH_LOCAL_ONLY_FENCE_PATHS: readonly string[]
export declare const MESH_LOCAL_ONLY_FENCE: MeshLocalOnlyFence

export interface MeshDesiredPlugin {
  readonly pluginId: string
  readonly source: {
    readonly kind: 'marketplace' | 'npm' | 'git'
    readonly ref: string
    readonly sourceId?: string
  }
  readonly targetVersion: string
  readonly enabled: boolean
  readonly selector?: MeshNodeSelector
  readonly rendererConfig?: Readonly<Record<string, unknown>>
  readonly serviceConfigs?: Readonly<Record<string, Readonly<Record<string, unknown>>>>
}

export type MeshDesiredPluginEntry = MeshDesiredPlugin

export type MeshCredentialTier = 'zero-secret-proxy' | 'e2e-encrypted-sync' | 'local-only'

export declare const MESH_CREDENTIAL_TIERS: readonly MeshCredentialTier[]

export type MeshModelProtocol =
  | 'anthropic-messages'
  | 'openai-responses'
  | 'openai-completions'
  | 'google-generative-ai'

export interface WrappedPeerSecret {
  readonly epoch: number
  readonly alg: 'x25519-xchacha20poly1305'
  readonly ephemeralPubKey: string
  readonly nonce: string
  readonly ciphertext: string
}

export interface MeshDesiredModelService {
  readonly id: string
  readonly kind: 'model-service'
  readonly displayName: string
  readonly baseUrl: string
  readonly protocols: readonly MeshModelProtocol[]
  readonly runtimeProtocols?: Readonly<Partial<Record<'agy' | 'dsh', string>>>
  readonly models?: Readonly<Record<string, readonly string[]>>
  readonly responseModelAliases?: Readonly<Record<string, readonly string[]>>
  readonly appliesTo?: readonly string[]
  readonly runtimeOptions?: Readonly<Record<string, unknown>> | null
  readonly timeoutMs?: number
  readonly enabled: boolean
  readonly credentialPolicy: {
    readonly tier: MeshCredentialTier
    readonly originNodeId: string
    readonly allowedGroups?: readonly string[]
    readonly allowedNodeIds?: readonly string[]
    readonly wrappedSecrets?: Readonly<Record<string, WrappedPeerSecret>>
  }
}

export type MeshVersionVector = Readonly<Record<string, number>>

export type MeshDesiredStateDomain =
  | 'core'
  | 'runtimes'
  | 'plugins'
  | 'modelServices'
  | 'accounts'
  | 'membership'

export interface MeshPatchOp {
  readonly op: 'set' | 'delete'
  readonly path: string
  readonly value?: unknown
}

export interface MeshDesiredStatePatch {
  readonly schemaVersion: 'mesh/v1'
  readonly patchId: string
  readonly meshId: string
  readonly scope: MeshConfigScope
  readonly domain: MeshDesiredStateDomain
  readonly hlc: string
  readonly versionVector: MeshVersionVector
  readonly ops: readonly MeshPatchOp[]
  readonly signer: {
    readonly nodeId: string
    readonly principalId: string
    readonly role: 'admin'
  }
  readonly signature: string
  readonly zoneId?: MeshZoneId
}

export interface MeshPairJoinRequest {
  readonly schemaVersion: 'mesh/v1'
  readonly invite: MeshInvitePayload
  readonly joiner: MeshNodeDescriptor
  readonly proofOfPossession: string
  readonly zoneId?: MeshZoneId
  readonly linkPolicy?: MeshPeerLinkPolicy
}

export interface MeshPairJoinResponse {
  readonly schemaVersion: 'mesh/v1'
  readonly ok: true
  readonly meshId: string
  readonly membershipPatch: PeerMembershipPatch
  readonly peers: readonly MeshNodeDescriptor[]
  readonly revocations: readonly PeerRevocationRecord[]
  readonly zoneId?: MeshZoneId
  readonly linkPolicy?: MeshPeerLinkPolicy
}

export interface MeshHeartbeatRequest {
  readonly schemaVersion: 'mesh/v1'
  readonly sender: MeshNodeDescriptor
  readonly versionVector: MeshVersionVector
  readonly stateMerkleRoot: string
  readonly membershipPatches?: readonly PeerMembershipPatch[]
  readonly revocations?: readonly PeerRevocationRecord[]
  readonly reconcileFailures?: readonly ReconcileFailureEvent[]
  readonly zoneId?: MeshZoneId
  readonly linkPolicy?: MeshPeerLinkPolicy
}

export interface MeshHeartbeatResponse {
  readonly schemaVersion: 'mesh/v1'
  readonly ok: true
  readonly responder: MeshNodeDescriptor
  readonly versionVector: MeshVersionVector
  readonly stateMerkleRoot: string
  readonly knownPeers?: readonly MeshNodeDescriptor[]
  readonly revocations?: readonly PeerRevocationRecord[]
  readonly zoneId?: MeshZoneId
  readonly linkPolicy?: MeshPeerLinkPolicy
}

export interface MeshTaskSummary {
  readonly providerId: string
  readonly remoteSessionId: string
  readonly hostId: string
  readonly title?: string
  readonly runtimeId?: MeshRuntimeId
  readonly modelId?: string
  readonly cwd?: string
  readonly status?: 'idle' | 'running' | 'completed' | 'failed' | 'unavailable'
  readonly updatedAt: string
  readonly zoneId?: MeshZoneId
  readonly exportScopes?: readonly string[]
}

export interface MeshTaskListRequest {
  readonly schemaVersion: 'mesh/v1'
  readonly assertion: MeshPrincipalAssertion
  readonly providerId?: string
  readonly cursor?: string
  readonly limit?: number
  readonly zoneId?: MeshZoneId
  readonly delegatedRoute?: readonly MeshDelegatedRouteHop[]
}

export interface MeshTaskListResponse {
  readonly schemaVersion: 'mesh/v1'
  readonly ok: true
  readonly nodeId: string
  readonly sessions: readonly MeshTaskSummary[]
  readonly nextCursor?: string
}

export interface MeshTaskReadRequest {
  readonly schemaVersion: 'mesh/v1'
  readonly assertion: MeshPrincipalAssertion
  readonly providerId: string
  readonly remoteSessionId: string
  readonly includeEvents?: boolean
  readonly zoneId?: MeshZoneId
  readonly delegatedRoute?: readonly MeshDelegatedRouteHop[]
}

export interface MeshTaskReadResponse {
  readonly schemaVersion: 'mesh/v1'
  readonly ok: true
  readonly nodeId: string
  readonly session: Readonly<Record<string, unknown>>
}

export interface MeshTaskCreateRequest {
  readonly schemaVersion: 'mesh/v1'
  readonly assertion: MeshPrincipalAssertion
  readonly operationId?: string
  readonly providerId: string
  readonly modelId?: string
  readonly cwd?: string
  readonly prompt: string
  readonly options?: Readonly<Record<string, unknown>>
  readonly zoneId?: MeshZoneId
  readonly delegatedRoute?: readonly MeshDelegatedRouteHop[]
}

export interface MeshTaskCreateResponse {
  readonly schemaVersion: 'mesh/v1'
  readonly ok: true
  readonly nodeId: string
  readonly providerId: string
  readonly remoteSessionId: string
  readonly turnId?: string
}

export type MeshTaskTurnAction = 'send' | 'steer' | 'interrupt'

export interface MeshTaskTurnRequest {
  readonly schemaVersion: 'mesh/v1'
  readonly assertion: MeshPrincipalAssertion
  readonly operationId?: string
  readonly providerId: string
  readonly remoteSessionId: string
  readonly action: MeshTaskTurnAction
  readonly prompt?: string
  readonly options?: Readonly<Record<string, unknown>>
  readonly zoneId?: MeshZoneId
  readonly delegatedRoute?: readonly MeshDelegatedRouteHop[]
}

export interface MeshTaskTurnResponse {
  readonly schemaVersion: 'mesh/v1'
  readonly ok: true
  readonly nodeId: string
  readonly providerId: string
  readonly remoteSessionId: string
  readonly action: MeshTaskTurnAction
  readonly turnId?: string
}

export interface MeshStatusResponse {
  readonly schemaVersion: 'mesh/v1'
  readonly ok: true
  readonly meshId: string
  readonly self: MeshNodeDescriptor
  readonly peers: readonly MeshNodeDescriptor[]
  readonly revokedNodeIds: readonly string[]
  readonly versionVector: MeshVersionVector
  readonly zoneId?: MeshZoneId
  readonly zones?: readonly MeshZoneSummary[]
  readonly peerLinkPolicies?: Readonly<Record<string, MeshPeerLinkPolicy>>
}

export type MeshRbacAction =
  | 'mesh.view'
  | 'session.list'
  | 'session.read'
  | 'session.stream'
  | 'session.write'
  | 'desired-state.mutate'
  | 'peer.manage'

export interface MeshRbacTarget {
  readonly providerId?: string
  readonly remoteSessionId?: string
}

export interface MeshPrincipalValidationOptions {
  readonly nowMs?: number
  readonly maxTtlMs?: number
  readonly clockSkewMs?: number
  readonly expectedMeshId?: string
  readonly expectedZoneId?: MeshZoneId
}

export type MeshPrincipalValidationResult =
  | { readonly ok: true; readonly value: MeshPrincipalAssertion }
  | { readonly ok: false; readonly reason: string }

export type ParsedMeshConfigScope =
  | { readonly layer: 'mesh-default' }
  | { readonly layer: 'group'; readonly group: string }
  | { readonly layer: 'node'; readonly nodeId: string }

export interface ParsedMeshProviderId {
  readonly nodeId: string
  readonly remoteProviderId: string
}

export declare function isValidMeshNodeId(value: unknown): value is string
export declare function isValidMeshId(value: unknown): value is string
export declare function isValidMeshPublicKey(value: unknown): value is string
export declare function parseMeshHlc(hlc: unknown): MeshHlcParts | null
export declare function isValidMeshHlc(hlc: unknown): hlc is string
export declare function formatMeshHlc(parts: MeshHlcParts): string
export declare function compareMeshHlc(a: string, b: string): -1 | 0 | 1
export declare function isMeshHlcWithinReplayWindow(hlc: string, nowMs: number, windowMs?: number): boolean
export declare function buildMeshRequestSigningPayload(input: MeshRequestSignaturePayload): string
export declare function matchesMeshNodeSelector(
  node: Pick<MeshNodeDescriptor, 'capabilities' | 'groups'> | MeshNodeCapabilities,
  selector?: MeshNodeSelector | null,
): boolean
export declare function validateMeshPrincipalAssertion(
  value: unknown,
  options?: MeshPrincipalValidationOptions,
): MeshPrincipalValidationResult
export declare function canMeshPrincipalPerform(
  assertion: MeshPrincipalAssertion,
  action: MeshRbacAction,
  target?: MeshRbacTarget,
): boolean
export declare function parseMeshConfigScope(scope: unknown): ParsedMeshConfigScope | null
export declare function isLocalOnlyMeshPath(path: unknown): boolean
export declare function formatMeshProviderId(nodeId: string, remoteProviderId: string): `mesh:${string}:${string}`
export declare function parseMeshProviderId(providerId: unknown): ParsedMeshProviderId | null
export declare function isValidMeshNodeDescriptor(value: unknown): value is MeshNodeDescriptor
export declare function isValidMeshDesiredStatePatch(value: unknown): value is MeshDesiredStatePatch
export declare function isValidMeshZoneId(value: unknown): value is MeshZoneId
export declare function isValidMeshPeerLinkPolicy(value: unknown): value is MeshPeerLinkPolicy
export declare function canMeshEdgeRelayMembership(
  sourceZoneId: unknown,
  targetLinkPolicy: unknown,
  targetPeerZoneId: unknown,
): boolean
export declare function canMeshEdgeExportScope(
  itemZones: unknown,
  edgeLinkPolicy: unknown,
): boolean
export declare function canMeshEdgeControl(
  direction: unknown,
  action: unknown,
): boolean
export declare function validateMeshDelegatedRoute(
  hops: unknown,
  zoneId: unknown,
  maxHops?: number,
): MeshDelegatedRouteValidationResult
