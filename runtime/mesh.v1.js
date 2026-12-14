export const MESH_PROTOCOL_CONTRACT = 'cordisx.mesh/v1'
export const MESH_SCHEMA_VERSION = 'mesh/v1'
export const MESH_REPLAY_WINDOW_MS = 60_000
export const MESH_PRINCIPAL_ASSERTION_TTL_MS = 60_000
export const MESH_DEFAULT_MAX_DELEGATED_HOPS = 4

export const MESH_CONTROL_DIRECTIONS = Object.freeze([
  'mutual',
  'manage-outbound',
  'managed-inbound',
  'observe-only',
])

export const MESH_EXPORT_SCOPE_CATEGORIES = Object.freeze([
  'sessions',
  'workspaces',
  'config',
  'plugins',
  'models',
])

export const MESH_HTTP_HEADERS = Object.freeze({
  node: 'X-CordisX-Mesh-Node',
  hlc: 'X-CordisX-Mesh-Hlc',
  nonce: 'X-CordisX-Mesh-Nonce',
  signature: 'X-CordisX-Mesh-Sig',
  principalAssertion: 'X-CordisX-Mesh-Principal',
})

export const MESH_CREDENTIAL_TIERS = Object.freeze([
  'zero-secret-proxy',
  'e2e-encrypted-sync',
  'local-only',
])

export const MESH_LOCAL_ONLY_FENCE_PATHS = Object.freeze([
  '/webAccess/bindHost',
  '/webAccess/port',
  '/webAccess/tlsCertPath',
  '/webAccess/tlsKeyPath',
  '/dataMode',
  '/codexHome',
  '/stateDirectory',
  '/dataDir',
  '/identity',
  '/sshAgentSocket',
  '/ipcSocket',
  '/localOverrides',
])

export const MESH_LOCAL_ONLY_FENCE = Object.freeze({
  scope: 'local-only',
  replicated: false,
  blockedPaths: MESH_LOCAL_ONLY_FENCE_PATHS,
})

const NODE_ID_RE = /^node_[0-9a-f]{24}$/
const MESH_ID_RE = /^mesh_[A-Za-z0-9_-]{8,64}$/
const PUBLIC_KEY_RE = /^ed25519:[A-Za-z0-9+/=_-]{32,128}$/
const SIGNATURE_RE = /^(ed25519:)?[A-Za-z0-9+/=_-]{40,248}$/
const SHA256_HEX_RE = /^[0-9a-f]{64}$/
const NONCE_RE = /^[A-Za-z0-9._~+/-]{8,128}$/
const GROUP_NAME_RE = /^[a-z0-9][a-z0-9._-]{0,63}$/
const ZONE_ID_RE = /^zone:[a-z0-9][a-z0-9._-]{0,63}$/
const HLC_RE = /^([0-9]{13}):([0-9]{4}):(node_[0-9a-f]{24})$/
const PATH_AND_QUERY_RE = /^\/[^\r\n]*$/
const JSON_POINTER_RE = /^\/([^~]|~[01])+$/
const ENDPOINT_URL_RE = /^(https?|wss?|ssh):\/\/\S+$/

const HTTP_METHODS = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'])
const OS_VALUES = new Set(['darwin', 'linux', 'win32'])
const ARCH_VALUES = new Set(['arm64', 'x64'])
const RUNTIME_IDS = new Set(['codex', 'claude-code', 'agy', 'dsh', 'aiden', 'cli-proxy-api'])
const TRANSPORTS = new Set(['https', 'lan-http', 'tailscale', 'ssh-tunnel'])
const HEALTH_VALUES = new Set(['healthy', 'degraded', 'draining', 'reconciling', 'offline'])
const PATCH_DOMAINS = new Set(['core', 'runtimes', 'plugins', 'modelServices', 'accounts', 'membership'])
const CONTROL_DIRECTIONS = new Set(MESH_CONTROL_DIRECTIONS)
const EXPORT_SCOPE_CATEGORIES = new Set(MESH_EXPORT_SCOPE_CATEGORIES)
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const isNonEmptyString = value => typeof value === 'string' && value.length <= 256 && value.trim().length > 0
const isNonNegInt = value => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0

function hasForbiddenKeys(value, depth = 0) {
  if (depth > 16) return true
  if (Array.isArray(value)) {
    for (const item of value) {
      if (hasForbiddenKeys(item, depth + 1)) return true
    }
    return false
  }
  if (!isRecord(value)) return false
  for (const key of Object.getOwnPropertyNames(value)) {
    if (FORBIDDEN_KEYS.has(key) || hasForbiddenKeys(value[key], depth + 1)) return true
  }
  return false
}

export function isValidMeshNodeId(value) {
  return typeof value === 'string' && NODE_ID_RE.test(value)
}

export function isValidMeshId(value) {
  return typeof value === 'string' && MESH_ID_RE.test(value)
}

export function isValidMeshPublicKey(value) {
  return typeof value === 'string' && PUBLIC_KEY_RE.test(value)
}

export function parseMeshHlc(hlc) {
  if (typeof hlc !== 'string') return null
  const match = HLC_RE.exec(hlc)
  if (!match) return null
  return {
    wallMs: Number.parseInt(match[1], 10),
    logical: Number.parseInt(match[2], 10),
    nodeId: match[3],
  }
}

export function isValidMeshHlc(hlc) {
  return parseMeshHlc(hlc) !== null
}

export function formatMeshHlc(parts) {
  if (!isRecord(parts)) throw new TypeError('HLC parts must be an object')
  const { wallMs, logical, nodeId } = parts
  if (!Number.isSafeInteger(wallMs) || wallMs < 0 || wallMs > 9_999_999_999_999) {
    throw new TypeError('HLC wallMs must be a non-negative integer fitting in 13 digits')
  }
  if (!Number.isSafeInteger(logical) || logical < 0 || logical > 9_999) {
    throw new TypeError('HLC logical counter must be an integer between 0 and 9999')
  }
  if (!isValidMeshNodeId(nodeId)) {
    throw new TypeError('HLC nodeId must match node_<24 lowercase hex>')
  }
  return `${String(wallMs).padStart(13, '0')}:${String(logical).padStart(4, '0')}:${nodeId}`
}

export function compareMeshHlc(a, b) {
  if (!isValidMeshHlc(a) || !isValidMeshHlc(b)) {
    throw new TypeError('Both operands to compareMeshHlc must be valid Mesh HLC strings')
  }
  if (a < b) return -1
  if (a > b) return 1
  return 0
}

export function isMeshHlcWithinReplayWindow(hlc, nowMs, windowMs = MESH_REPLAY_WINDOW_MS) {
  const parsed = parseMeshHlc(hlc)
  if (!parsed) return false
  if (!Number.isFinite(nowMs) || !Number.isFinite(windowMs) || windowMs < 0) return false
  return Math.abs(nowMs - parsed.wallMs) <= windowMs
}

export function buildMeshRequestSigningPayload(input) {
  if (!isRecord(input)) throw new TypeError('Signing payload input must be an object')
  const { method, pathAndQuery, bodySha256, hlc, nonce } = input
  if (typeof method !== 'string' || !HTTP_METHODS.has(method)) {
    throw new TypeError('Signing payload method must be a supported uppercase HTTP method')
  }
  if (
    typeof pathAndQuery !== 'string'
    || pathAndQuery.length === 0
    || pathAndQuery.length > 4096
    || !PATH_AND_QUERY_RE.test(pathAndQuery)
  ) {
    throw new TypeError('Signing payload pathAndQuery must start with "/" and contain no CR/LF')
  }
  if (typeof bodySha256 !== 'string' || !SHA256_HEX_RE.test(bodySha256)) {
    throw new TypeError('Signing payload bodySha256 must be a 64-character lowercase hex digest')
  }
  if (!isValidMeshHlc(hlc)) {
    throw new TypeError('Signing payload hlc must be a valid Mesh HLC string')
  }
  if (typeof nonce !== 'string' || !NONCE_RE.test(nonce)) {
    throw new TypeError('Signing payload nonce must be 8-128 URL-safe characters')
  }
  return `${method}\n${pathAndQuery}\n${bodySha256}\n${hlc}\n${nonce}`
}

export function matchesMeshNodeSelector(node, selector) {
  if (!isRecord(node)) return false
  if (selector === undefined || selector === null) return true
  if (!isRecord(selector)) return false

  const capabilities = isRecord(node.capabilities) ? node.capabilities : node
  const groups = Array.isArray(node.groups) ? node.groups : []

  if (selector.os !== undefined) {
    if (!Array.isArray(selector.os) || selector.os.length === 0) return false
    if (!selector.os.includes(capabilities.os)) return false
  }
  if (selector.arch !== undefined) {
    if (!Array.isArray(selector.arch) || selector.arch.length === 0) return false
    if (!selector.arch.includes(capabilities.arch)) return false
  }
  if (selector.groups !== undefined) {
    if (!Array.isArray(selector.groups) || selector.groups.length === 0) return false
    if (!selector.groups.some(group => groups.includes(group))) return false
  }
  if (selector.requiresDesktopUi === true && capabilities.hasDesktopUi !== true) {
    return false
  }
  return true
}

export function validateMeshPrincipalAssertion(value, options = {}) {
  if (!isRecord(value) || hasForbiddenKeys(value)) {
    return { ok: false, reason: 'invalid-structure' }
  }
  if (value.version !== 1) return { ok: false, reason: 'unsupported-version' }
  if (!isValidMeshId(value.meshId)) return { ok: false, reason: 'invalid-mesh-id' }
  if (!isValidMeshNodeId(value.originNodeId)) return { ok: false, reason: 'invalid-origin-node-id' }
  if (typeof value.originSignature !== 'string' || !SIGNATURE_RE.test(value.originSignature)) {
    return { ok: false, reason: 'invalid-signature-format' }
  }
  if (!isNonNegInt(value.issuedAtMs) || !isNonNegInt(value.expiresAtMs)) {
    return { ok: false, reason: 'invalid-timestamps' }
  }
  if (value.expiresAtMs < value.issuedAtMs) {
    return { ok: false, reason: 'inverted-expiry' }
  }
  const maxTtlMs = typeof options.maxTtlMs === 'number' ? options.maxTtlMs : MESH_PRINCIPAL_ASSERTION_TTL_MS
  if (value.expiresAtMs - value.issuedAtMs > maxTtlMs) {
    return { ok: false, reason: 'ttl-exceeded' }
  }
  if (typeof options.nowMs === 'number') {
    const clockSkewMs = typeof options.clockSkewMs === 'number' ? options.clockSkewMs : 5_000
    if (options.nowMs > value.expiresAtMs + clockSkewMs) {
      return { ok: false, reason: 'expired' }
    }
    if (value.issuedAtMs > options.nowMs + clockSkewMs) {
      return { ok: false, reason: 'not-yet-valid' }
    }
  }
  if (options.expectedMeshId !== undefined && value.meshId !== options.expectedMeshId) {
    return { ok: false, reason: 'mesh-mismatch' }
  }
  if (value.zoneId !== undefined && !isValidMeshZoneId(value.zoneId)) {
    return { ok: false, reason: 'invalid-zone-id' }
  }
  if (options.expectedZoneId !== undefined && value.zoneId !== options.expectedZoneId) {
    return { ok: false, reason: 'zone-mismatch' }
  }
  if (value.delegatedRoute !== undefined) {
    const routeZoneId = value.zoneId ?? options.expectedZoneId
    if (!isValidMeshZoneId(routeZoneId)) {
      return { ok: false, reason: 'missing-zone-for-delegated-route' }
    }
    const routeCheck = validateMeshDelegatedRoute(value.delegatedRoute, routeZoneId)
    if (!routeCheck.ok) {
      return routeCheck
    }
  }

  const { principalKind, role, accountId, guestScope } = value
  if (principalKind === 'owner') {
    if (role !== 'admin') return { ok: false, reason: 'owner-must-be-admin' }
    if (guestScope !== undefined) return { ok: false, reason: 'unexpected-guest-scope' }
    if (accountId !== undefined && !isNonEmptyString(accountId)) {
      return { ok: false, reason: 'invalid-account-id' }
    }
    return { ok: true, value }
  }
  if (principalKind === 'member') {
    if (role !== 'admin' && role !== 'member' && role !== 'viewer') {
      return { ok: false, reason: 'invalid-member-role' }
    }
    if (!isNonEmptyString(accountId)) return { ok: false, reason: 'missing-account-id' }
    if (guestScope !== undefined) return { ok: false, reason: 'unexpected-guest-scope' }
    return { ok: true, value }
  }
  if (principalKind === 'guest') {
    if (role !== 'viewer') return { ok: false, reason: 'guest-must-be-viewer' }
    if (!isRecord(guestScope)) return { ok: false, reason: 'missing-guest-scope' }
    if (
      !isNonEmptyString(guestScope.shareId)
      || !isNonEmptyString(guestScope.providerId)
      || !isNonEmptyString(guestScope.remoteSessionId)
      || typeof guestScope.allowLiveStream !== 'boolean'
    ) {
      return { ok: false, reason: 'invalid-guest-scope' }
    }
    return { ok: true, value }
  }
  return { ok: false, reason: 'invalid-principal-kind' }
}

export function canMeshPrincipalPerform(assertion, action, target = {}) {
  const checked = validateMeshPrincipalAssertion(assertion)
  if (!checked.ok) return false
  const { principalKind, role, guestScope } = assertion

  if (principalKind === 'guest') {
    if (!guestScope) return false
    if (action === 'session.read') {
      return target.providerId === guestScope.providerId && target.remoteSessionId === guestScope.remoteSessionId
    }
    if (action === 'session.stream') {
      return (
        guestScope.allowLiveStream === true
        && target.providerId === guestScope.providerId
        && target.remoteSessionId === guestScope.remoteSessionId
      )
    }
    return false
  }

  switch (action) {
    case 'mesh.view':
    case 'session.list':
    case 'session.read':
    case 'session.stream':
      return role === 'admin' || role === 'member' || role === 'viewer'
    case 'session.write':
      return role === 'admin' || role === 'member'
    case 'desired-state.mutate':
    case 'peer.manage':
      return role === 'admin'
    default:
      return false
  }
}

export function parseMeshConfigScope(scope) {
  if (typeof scope !== 'string') return null
  if (scope === 'mesh-default') return { layer: 'mesh-default' }
  if (scope.startsWith('group:')) {
    const group = scope.slice('group:'.length)
    return GROUP_NAME_RE.test(group) ? { layer: 'group', group } : null
  }
  if (scope.startsWith('node:')) {
    const nodeId = scope.slice('node:'.length)
    return isValidMeshNodeId(nodeId) ? { layer: 'node', nodeId } : null
  }
  return null
}

export function isLocalOnlyMeshPath(path) {
  if (typeof path !== 'string' || !path.startsWith('/')) return false
  for (const blocked of MESH_LOCAL_ONLY_FENCE_PATHS) {
    if (path === blocked || path.startsWith(`${blocked}/`)) return true
  }
  return false
}

export function formatMeshProviderId(nodeId, remoteProviderId) {
  if (!isValidMeshNodeId(nodeId)) {
    throw new TypeError('nodeId must match node_<24 lowercase hex>')
  }
  if (!isNonEmptyString(remoteProviderId) || /\s/.test(remoteProviderId)) {
    throw new TypeError('remoteProviderId must be a non-empty string without whitespace')
  }
  return `mesh:${nodeId}:${remoteProviderId}`
}

export function parseMeshProviderId(providerId) {
  if (typeof providerId !== 'string' || !providerId.startsWith('mesh:')) return null
  const firstColon = providerId.indexOf(':')
  const secondColon = providerId.indexOf(':', firstColon + 1)
  if (secondColon === -1) return null
  const nodeId = providerId.slice(firstColon + 1, secondColon)
  const remoteProviderId = providerId.slice(secondColon + 1)
  if (!isValidMeshNodeId(nodeId) || !isNonEmptyString(remoteProviderId) || /\s/.test(remoteProviderId)) {
    return null
  }
  return { nodeId, remoteProviderId }
}

export function isValidMeshNodeDescriptor(value) {
  if (!isRecord(value) || hasForbiddenKeys(value)) return false
  if (value.schemaVersion !== MESH_SCHEMA_VERSION) return false
  if (!isValidMeshId(value.meshId)) return false
  if (!isValidMeshNodeId(value.nodeId)) return false
  if (!isNonEmptyString(value.displayName)) return false
  if (!isValidMeshPublicKey(value.publicKey)) return false
  if (!isNonEmptyString(value.cordisxVersion)) return false
  if (!Array.isArray(value.groups) || !value.groups.every(group => typeof group === 'string' && GROUP_NAME_RE.test(group))) {
    return false
  }
  if (!isRecord(value.tags)) return false
  for (const tagValue of Object.values(value.tags)) {
    if (typeof tagValue !== 'string' || tagValue.length > 256) return false
  }
  if (!isRecord(value.capabilities)) return false
  const caps = value.capabilities
  if (!OS_VALUES.has(caps.os) || !ARCH_VALUES.has(caps.arch) || typeof caps.hasDesktopUi !== 'boolean') {
    return false
  }
  if (
    !Array.isArray(caps.installedRuntimes)
    || !caps.installedRuntimes.every(
      entry =>
        isRecord(entry)
        && RUNTIME_IDS.has(entry.runtime)
        && isNonEmptyString(entry.version)
        && typeof entry.available === 'boolean',
    )
  ) {
    return false
  }
  if (
    !Array.isArray(caps.supportedTransports)
    || caps.supportedTransports.length === 0
    || !caps.supportedTransports.every(transport => TRANSPORTS.has(transport))
  ) {
    return false
  }
  if (
    !Array.isArray(value.endpoints)
    || !value.endpoints.every(
      ep =>
        isRecord(ep)
        && TRANSPORTS.has(ep.transport)
        && typeof ep.url === 'string'
        && ENDPOINT_URL_RE.test(ep.url)
        && isNonNegInt(ep.priority)
        && ep.priority <= 65535,
    )
  ) {
    return false
  }
  if (!isNonNegInt(value.activeSessionCount)) return false
  if (!HEALTH_VALUES.has(value.health)) return false
  if (typeof value.observedStateHash !== 'string' || !SHA256_HEX_RE.test(value.observedStateHash)) return false
  if (!isValidMeshHlc(value.lastSeenHlc)) return false
  if (value.zoneId !== undefined && !isValidMeshZoneId(value.zoneId)) return false
  if (value.zoneIds !== undefined && (!Array.isArray(value.zoneIds) || !value.zoneIds.every(isValidMeshZoneId))) {
    return false
  }
  return true
}

export function isValidMeshDesiredStatePatch(value) {
  if (!isRecord(value) || hasForbiddenKeys(value)) return false
  if (value.schemaVersion !== MESH_SCHEMA_VERSION) return false
  if (typeof value.patchId !== 'string' || !SHA256_HEX_RE.test(value.patchId)) return false
  if (!isValidMeshId(value.meshId)) return false
  if (parseMeshConfigScope(value.scope) === null) return false
  if (!PATCH_DOMAINS.has(value.domain)) return false
  if (!isValidMeshHlc(value.hlc)) return false
  if (!isRecord(value.versionVector)) return false
  for (const [nodeId, counter] of Object.entries(value.versionVector)) {
    if (!isValidMeshNodeId(nodeId) || !isNonNegInt(counter)) return false
  }
  if (!Array.isArray(value.ops) || value.ops.length === 0) return false
  for (const op of value.ops) {
    if (!isRecord(op)) return false
    if (op.op !== 'set' && op.op !== 'delete') return false
    if (typeof op.path !== 'string' || !JSON_POINTER_RE.test(op.path)) return false
    if (isLocalOnlyMeshPath(op.path)) return false
    if (op.op === 'delete' && Object.hasOwn(op, 'value')) return false
  }
  if (
    !isRecord(value.signer)
    || !isValidMeshNodeId(value.signer.nodeId)
    || !isNonEmptyString(value.signer.principalId)
    || value.signer.role !== 'admin'
  ) {
    return false
  }
  if (typeof value.signature !== 'string' || !SIGNATURE_RE.test(value.signature)) return false
  if (value.zoneId !== undefined && !isValidMeshZoneId(value.zoneId)) return false
  return true
}

export function isValidMeshZoneId(value) {
  return typeof value === 'string' && ZONE_ID_RE.test(value)
}

export function isValidMeshPeerLinkPolicy(value) {
  if (!isRecord(value) || hasForbiddenKeys(value)) return false
  if (!isValidMeshZoneId(value.zoneId)) return false
  if (typeof value.controlDirection !== 'string' || !CONTROL_DIRECTIONS.has(value.controlDirection)) return false
  if (!Array.isArray(value.exportScopes) || !value.exportScopes.every(isNonEmptyString)) return false
  if (typeof value.relayMembership !== 'boolean') return false
  if (value.exportCategories !== undefined) {
    if (
      !Array.isArray(value.exportCategories)
      || !value.exportCategories.every(cat => typeof cat === 'string' && EXPORT_SCOPE_CATEGORIES.has(cat))
    ) {
      return false
    }
  }
  if (value.maxDelegatedHops !== undefined) {
    if (!isNonNegInt(value.maxDelegatedHops) || value.maxDelegatedHops > 16) return false
  }
  return true
}

export function canMeshEdgeRelayMembership(sourceZoneId, targetLinkPolicy, targetPeerZoneId) {
  if (!isValidMeshZoneId(sourceZoneId) || !isValidMeshZoneId(targetPeerZoneId)) return false
  if (!isValidMeshPeerLinkPolicy(targetLinkPolicy)) return false
  if (targetLinkPolicy.relayMembership !== true) return false
  if (sourceZoneId !== targetLinkPolicy.zoneId) return false
  if (targetLinkPolicy.zoneId !== targetPeerZoneId) return false
  return true
}

export function canMeshEdgeExportScope(itemZones, edgeLinkPolicy) {
  if (!isValidMeshPeerLinkPolicy(edgeLinkPolicy)) return false
  if (edgeLinkPolicy.exportScopes.length === 0) return false
  if (!Array.isArray(itemZones) || itemZones.length === 0) return false

  let hasOwningZone = false
  for (const tag of itemZones) {
    if (!isNonEmptyString(tag)) return false
    if (tag.startsWith('zone:')) {
      if (!isValidMeshZoneId(tag) || tag !== edgeLinkPolicy.zoneId) return false
      hasOwningZone = true
    }
  }
  if (!hasOwningZone) return false

  const allowed = new Set(
    edgeLinkPolicy.exportScopes.filter(scope => !scope.startsWith('zone:') || scope === edgeLinkPolicy.zoneId),
  )
  return itemZones.some(tag => allowed.has(tag))
}

export function canMeshEdgeControl(direction, action) {
  if (typeof direction !== 'string' || !CONTROL_DIRECTIONS.has(direction)) return false
  switch (action) {
    case 'outbound.observe':
    case 'inbound.observe':
      return true
    case 'outbound.manage':
      return direction === 'mutual' || direction === 'manage-outbound'
    case 'inbound.manage':
      return direction === 'mutual' || direction === 'managed-inbound'
    default:
      return false
  }
}

export function validateMeshDelegatedRoute(hops, zoneId, maxHops = MESH_DEFAULT_MAX_DELEGATED_HOPS) {
  if (!isValidMeshZoneId(zoneId)) {
    return { ok: false, reason: 'invalid-zone-id' }
  }
  if (!Number.isSafeInteger(maxHops) || maxHops < 1 || maxHops > 16) {
    return { ok: false, reason: 'invalid-max-hops' }
  }
  if (!Array.isArray(hops) || hops.length === 0) {
    return { ok: false, reason: 'empty-route' }
  }
  if (hops.length > maxHops) {
    return { ok: false, reason: 'max-hops-exceeded' }
  }
  const seenNodeIds = new Set()
  for (const hop of hops) {
    if (!isRecord(hop) || hasForbiddenKeys(hop)) {
      return { ok: false, reason: 'invalid-hop' }
    }
    if (!isValidMeshNodeId(hop.nodeId)) {
      return { ok: false, reason: 'invalid-hop-node-id' }
    }
    if (!isValidMeshZoneId(hop.zoneId)) {
      return { ok: false, reason: 'invalid-hop-zone-id' }
    }
    if (hop.zoneId !== zoneId) {
      return { ok: false, reason: 'cross-zone-hop' }
    }
    if (!isNonNegInt(hop.forwardedAtMs)) {
      return { ok: false, reason: 'invalid-hop-timestamp' }
    }
    if (typeof hop.signature !== 'string' || !SIGNATURE_RE.test(hop.signature)) {
      return { ok: false, reason: 'invalid-hop-signature' }
    }
    if (seenNodeIds.has(hop.nodeId)) {
      return { ok: false, reason: 'route-loop' }
    }
    seenNodeIds.add(hop.nodeId)
  }
  return { ok: true }
}
