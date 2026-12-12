import { MESSAGE_ORIGIN_PREFIX, parseOriginMessage } from './message-origin.v1.js'

export const MESSAGE_ENVELOPE_PREFIX = '@cordisx/message/2 '
export const MESSAGE_ENVELOPE_CONTRACT = 'cordisx.message-envelope/v1'
export const MESSAGE_ENVELOPE_MAX_HEADER_LENGTH = 16384

const MAX_DEPTH = 16
const UNSAFE_CHARS = /[\p{Cc}\p{Cf}\p{Cs}\u2028\u2029]/u
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype'])
const KINDS = new Set([
  'channel-incoming',
  'channel-reaction',
  'host-notice',
  'agent-delegated',
  'continuation',
  'chatroom-assignment',
  'origin-tagged',
  'custom',
])
const CONVERSATION_KINDS = new Set(['direct', 'group', 'thread', 'unknown'])
const FILE_KINDS = new Set(['image', 'file', 'audio', 'video', 'reference'])
const FILE_STATUSES = new Set(['ready', 'unavailable'])
const SUMMARY_TONES = new Set(['neutral', 'info', 'warning'])

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const isNonNegInt = value => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
const isPrintable = (value, maxLength) =>
  typeof value === 'string' && value.length <= maxLength && value.trim().length > 0 && !UNSAFE_CHARS.test(value)

function hasUnsafeStructure(value, depth = 0) {
  if (depth > MAX_DEPTH) return true
  if (Array.isArray(value)) {
    for (const item of value) {
      if (hasUnsafeStructure(item, depth + 1)) return true
    }
    return false
  }
  if (!isRecord(value)) return false
  for (const key of Object.getOwnPropertyNames(value)) {
    if (FORBIDDEN_KEYS.has(key) || hasUnsafeStructure(value[key], depth + 1)) return true
  }
  return false
}

const str = maxLength => value => (isPrintable(value, maxLength) ? value : null)
const bool = value => (typeof value === 'boolean' ? value : null)
const int = value => (isNonNegInt(value) ? value : null)
const oneOf = set => value => (typeof value === 'string' && set.has(value) ? value : null)

function pickFields(source, spec, allowUndefined) {
  if (!isRecord(source)) return null
  const out = {}
  for (const [key, rule] of Object.entries(spec)) {
    const present = Object.hasOwn(source, key)
    if (!present || (allowUndefined && source[key] === undefined)) {
      if (rule.required) return null
      continue
    }
    const validated = rule.parse(source[key], allowUndefined)
    if (validated === null) return null
    out[key] = validated
  }
  return out
}

function pickArray(source, maxItems, parseItem, allowUndefined) {
  if (!Array.isArray(source) || source.length > maxItems) return null
  const out = []
  for (const item of source) {
    const validated = parseItem(item, allowUndefined)
    if (validated === null) return null
    out.push(validated)
  }
  return out
}

const originIdentitySpec = { id: { required: true, parse: str(160) }, label: { parse: str(160) } }
const originSpec = {
  source: { required: true, parse: (v, u) => pickFields(v, originIdentitySpec, u) },
  sender: { parse: (v, u) => pickFields(v, originIdentitySpec, u) },
  chat: { parse: (v, u) => pickFields(v, originIdentitySpec, u) },
}
const channelSpec = {
  adapterId: { required: true, parse: str(160) },
  platform: { parse: str(160) },
  accountId: { parse: str(160) },
  tenantId: { parse: str(160) },
  conversationId: { parse: str(256) },
  conversationKind: { parse: oneOf(CONVERSATION_KINDS) },
  conversationName: { parse: str(256) },
  threadId: { parse: str(256) },
  messageId: { parse: str(256) },
  eventId: { parse: str(256) },
}
const senderSpec = {
  id: { parse: str(256) },
  name: { parse: str(256) },
  role: { parse: str(120) },
  avatarUrl: { parse: str(4096) },
  mentionedBot: { parse: bool },
}
const originSessionSpec = {
  runtimeId: { parse: str(120) },
  providerId: { parse: str(120) },
  sessionId: { required: true, parse: str(256) },
  turnId: { parse: str(256) },
  label: { parse: str(256) },
}
const chatroomSpec = {
  roomId: { required: true, parse: str(256) },
  memberId: { parse: str(256) },
  label: { parse: str(256) },
  role: { parse: str(120) },
  runId: { parse: str(256) },
}
const sourceSpec = {
  channel: { parse: (v, u) => pickFields(v, channelSpec, u) },
  sender: { parse: (v, u) => pickFields(v, senderSpec, u) },
  originSession: { parse: (v, u) => pickFields(v, originSessionSpec, u) },
  chatroom: { parse: (v, u) => pickFields(v, chatroomSpec, u) },
  origin: { parse: (v, u) => pickFields(v, originSpec, u) },
}
const fileSpec = {
  name: { required: true, parse: str(256) },
  path: { parse: str(512) },
  mediaType: { parse: str(160) },
  size: { parse: int },
  kind: { required: true, parse: oneOf(FILE_KINDS) },
  status: { parse: oneOf(FILE_STATUSES) },
}
const quotedSpec = {
  messageId: { parse: str(256) },
  parentId: { parse: str(256) },
  senderId: { parse: str(256) },
  senderName: { parse: str(256) },
  excerpt: { parse: str(512) },
  sentAt: { parse: str(64) },
}
const mentionSpec = {
  id: { required: true, parse: str(256) },
  name: { parse: str(256) },
  key: { parse: str(120) },
}
const noticeSpec = {
  code: { required: true, parse: str(120) },
  reminder: { parse: int },
  finishSeconds: { parse: int },
}
const summarySpec = {
  title: { parse: str(256) },
  subtitle: { parse: str(512) },
  tone: { parse: oneOf(SUMMARY_TONES) },
}
const channelConfigSpec = {
  autoReplyEnabled: { parse: bool },
  replyMode: { parse: str(120) },
  fallbackMode: { parse: str(120) },
  routingPolicy: { parse: str(256) },
  profile: { parse: str(160) },
}
const personaSpec = {
  personaId: { parse: str(160) },
  name: { parse: str(160) },
  revision: { parse: str(120) },
  styleSummary: { parse: str(512) },
}
const memoryRecordSpec = {
  id: { parse: str(160) },
  title: { required: true, parse: str(256) },
  kind: { parse: str(120) },
}
const memorySpec = {
  action: { parse: str(120) },
  status: { parse: str(120) },
  audience: { parse: str(120) },
  recordCount: { parse: int },
  records: { parse: (v, u) => pickArray(v, 32, (item, allow) => pickFields(item, memoryRecordSpec, allow), u) },
}
const continuationSpec = {
  mode: { parse: str(120) },
  sourceSessionId: { parse: str(256) },
  sourceRuntime: { parse: str(120) },
  goal: { parse: str(512) },
  remaining: { parse: str(512) },
}
const reactionSpec = {
  action: { required: true, parse: str(120) },
  emojiType: { required: true, parse: str(120) },
  targetMessageId: { parse: str(256) },
  targetExcerpt: { parse: str(512) },
}
const detailEntrySpec = {
  key: { required: true, parse: str(120) },
  value: { required: true, parse: str(512) },
  mono: { parse: bool },
}
const detailSectionSpec = {
  id: { required: true, parse: str(120) },
  title: { required: true, parse: str(160) },
  entries: {
    required: true,
    parse: (v, u) => pickArray(v, 32, (item, allow) => pickFields(item, detailEntrySpec, allow), u),
  },
}
const detailsSpec = {
  channelConfig: { parse: (v, u) => pickFields(v, channelConfigSpec, u) },
  persona: { parse: (v, u) => pickFields(v, personaSpec, u) },
  memory: { parse: (v, u) => pickFields(v, memorySpec, u) },
  continuation: { parse: (v, u) => pickFields(v, continuationSpec, u) },
  reaction: { parse: (v, u) => pickFields(v, reactionSpec, u) },
  sections: { parse: (v, u) => pickArray(v, 16, (item, allow) => pickFields(item, detailSectionSpec, allow), u) },
}
const headerOptionalSpec = {
  customKind: { parse: str(120) },
  operationId: { parse: str(256) },
  receivedAt: { parse: str(64) },
  source: { parse: (v, u) => pickFields(v, sourceSpec, u) },
  files: { parse: (v, u) => pickArray(v, 64, (item, allow) => pickFields(item, fileSpec, allow), u) },
  quoted: { parse: (v, u) => pickFields(v, quotedSpec, u) },
  mentions: { parse: (v, u) => pickArray(v, 64, (item, allow) => pickFields(item, mentionSpec, allow), u) },
  notice: { parse: (v, u) => pickFields(v, noticeSpec, u) },
  summary: { parse: (v, u) => pickFields(v, summarySpec, u) },
  details: { parse: (v, u) => pickFields(v, detailsSpec, u) },
}

function projectHeader(rawHeader, { allowUndefined, contextLengthOverride }) {
  if (!isRecord(rawHeader) || hasUnsafeStructure(rawHeader)) return null
  if (allowUndefined) {
    if (Object.hasOwn(rawHeader, 'v') && rawHeader.v !== undefined && rawHeader.v !== 1) return null
    if (Object.hasOwn(rawHeader, 'contextLength') && rawHeader.contextLength !== undefined) return null
  } else if (!Object.hasOwn(rawHeader, 'v') || rawHeader.v !== 1) {
    return null
  }
  if (!Object.hasOwn(rawHeader, 'kind') || !KINDS.has(rawHeader.kind)) return null
  let contextLength = 0
  if (contextLengthOverride !== undefined) {
    contextLength = contextLengthOverride
  } else if (Object.hasOwn(rawHeader, 'contextLength')) {
    if (!isNonNegInt(rawHeader.contextLength)) return null
    contextLength = rawHeader.contextLength
  }
  const rest = pickFields(rawHeader, headerOptionalSpec, allowUndefined)
  if (rest === null) return null
  const header = { v: 1, kind: rawHeader.kind }
  if (contextLength > 0) header.contextLength = contextLength
  return Object.assign(header, rest)
}

/** Parse a v2 message envelope, delegating @cordisx/message/1 to message-origin/v1. */
export function parseMessageEnvelope(raw) {
  if (typeof raw !== 'string') throw new TypeError('Expected message text')
  if (raw.startsWith(MESSAGE_ENVELOPE_PREFIX)) {
    const malformed = { version: 'plain', raw, body: raw, malformed: true }
    const end = raw.slice(0, MESSAGE_ENVELOPE_MAX_HEADER_LENGTH + 1).indexOf('\n')
    if (end < 0) return malformed
    let parsedJson
    try {
      parsedJson = JSON.parse(raw.slice(MESSAGE_ENVELOPE_PREFIX.length, end))
    } catch {
      return malformed
    }
    const header = projectHeader(parsedJson, { allowUndefined: false })
    if (!header) return malformed
    const rest = raw.slice(end + 1)
    const contextLength = header.contextLength ?? 0
    if (contextLength === 0) {
      return { version: 2, contract: MESSAGE_ENVELOPE_CONTRACT, raw, header, context: '', body: rest }
    }
    if (rest.length < contextLength) return malformed
    if (rest.length === contextLength) {
      return { version: 2, contract: MESSAGE_ENVELOPE_CONTRACT, raw, header, context: rest, body: '' }
    }
    if (rest.length >= contextLength + 2 && rest.charCodeAt(contextLength) === 10 && rest.charCodeAt(contextLength + 1) === 10) {
      return {
        version: 2,
        contract: MESSAGE_ENVELOPE_CONTRACT,
        raw,
        header,
        context: rest.slice(0, contextLength),
        body: rest.slice(contextLength + 2),
      }
    }
    return malformed
  }
  if (raw.startsWith(MESSAGE_ORIGIN_PREFIX)) {
    const origin = parseOriginMessage(raw)
    if (!origin.metadata) return { version: 'plain', raw, body: raw, malformed: true }
    return {
      version: 1,
      contract: MESSAGE_ENVELOPE_CONTRACT,
      raw,
      header: { v: 1, kind: 'origin-tagged', source: { origin: origin.metadata } },
      context: '',
      body: origin.body,
    }
  }
  return { version: 'plain', raw, body: raw }
}

/** Format a canonical @cordisx/message/2 envelope with exact LF-normalized context fencing. */
export function formatMessageEnvelope(input) {
  if (!isRecord(input)) throw new TypeError('Expected message envelope input')
  const { header: rawHeader, context = '', body = '' } = input
  if (typeof context !== 'string' || typeof body !== 'string') throw new TypeError('Expected string context and body')
  const normalizedContext = context.replace(/\r\n?/g, '\n')
  const header = projectHeader(rawHeader, { allowUndefined: true, contextLengthOverride: normalizedContext.length })
  if (!header) throw new TypeError('Invalid message envelope header')
  const headerLine = MESSAGE_ENVELOPE_PREFIX + JSON.stringify(header)
  if (headerLine.length > MESSAGE_ENVELOPE_MAX_HEADER_LENGTH) {
    throw new TypeError(`Message envelope header exceeds ${MESSAGE_ENVELOPE_MAX_HEADER_LENGTH} UTF-16 code units`)
  }
  const raw = normalizedContext.length === 0
    ? `${headerLine}\n${body}`
    : body.length > 0
    ? `${headerLine}\n${normalizedContext}\n\n${body}`
    : `${headerLine}\n${normalizedContext}`
  if (parseMessageEnvelope(raw).version !== 2) throw new TypeError('Invalid message envelope')
  return raw
}

/** Append LLM-only context inside an existing @cordisx/message/2 envelope without altering body. */
export function appendEnvelopeContext(raw, extraContext) {
  if (typeof raw !== 'string' || typeof extraContext !== 'string') {
    throw new TypeError('Expected string envelope and context')
  }
  const parsed = parseMessageEnvelope(raw)
  if (parsed.version !== 2) throw new TypeError('Expected a valid @cordisx/message/2 envelope')
  const normalizedExtra = extraContext.replace(/\r\n?/g, '\n')
  if (normalizedExtra.length === 0) return raw
  const nextContext = parsed.context.length > 0 ? `${parsed.context}\n${normalizedExtra}` : normalizedExtra
  const { contextLength: _ignored, ...headerWithoutLength } = parsed.header
  return formatMessageEnvelope({ header: headerWithoutLength, context: nextContext, body: parsed.body })
}

/** Mask ephemeral Host CLI tokens (--context <hex> and progressToken) before display or copy. */
export function redactEnvelopeContext(text) {
  if (typeof text !== 'string') throw new TypeError('Expected text to redact')
  return text
    .replace(/(--context(?:\s+|=))(["']?)[0-9a-fA-F]{8,}\2/g, '$1$2[redacted]$2')
    .replace(/((["']?)progressToken\2\s*[:=]\s*)(["'])(?:\\.|(?!\3)[^\\\r\n])*\3/g, '$1$3[redacted]$3')
    .replace(/((["']?)progressToken\2\s*[:=]\s*)(?!["']|\[redacted\])([^\s,}\]"']+)/g, '$1[redacted]')
}
