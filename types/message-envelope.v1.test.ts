import type {
  MessageEnvelopeFormatInputV1,
  MessageEnvelopeHeaderV1,
  MessageEnvelopeKindV1,
  ParsedMessageEnvelopeV1,
} from './message-envelope.v1.js'
import {
  appendEnvelopeContext,
  formatMessageEnvelope,
  MESSAGE_ENVELOPE_CONTRACT,
  MESSAGE_ENVELOPE_MAX_HEADER_LENGTH,
  MESSAGE_ENVELOPE_PREFIX,
  parseMessageEnvelope,
  redactEnvelopeContext,
} from './message-envelope.v1.js'

MESSAGE_ENVELOPE_PREFIX satisfies '@cordisx/message/2 '
MESSAGE_ENVELOPE_CONTRACT satisfies 'cordisx.message-envelope/v1'
MESSAGE_ENVELOPE_MAX_HEADER_LENGTH satisfies 16384

const channelHeader = {
  v: 1,
  kind: 'channel-incoming',
  operationId: 'op-1',
  receivedAt: '2026-12-12T03:00:00Z',
  source: {
    channel: {
      adapterId: 'feishu',
      platform: 'feishu',
      accountId: 'acc-1',
      conversationId: 'oc_123',
      conversationKind: 'direct',
      conversationName: 'Alice',
      messageId: 'om_1',
    },
    sender: {
      id: 'ou_1',
      name: 'Alice',
      avatarUrl: 'data:image/png;base64,iVBORw0KGgo=',
      mentionedBot: false,
    },
  },
  files: [
    {
      name: 'report.pdf',
      mediaType: 'application/pdf',
      size: 1024,
      kind: 'file',
      status: 'ready',
    },
  ],
  quoted: {
    messageId: 'om_0',
    senderName: 'Bot',
    excerpt: 'Earlier reply',
  },
  mentions: [{ id: 'ou_bot', name: 'CordisX', key: '@_user_1' }],
  summary: { title: 'Feishu DM', tone: 'neutral' },
  details: {
    channelConfig: { autoReplyEnabled: true, replyMode: 'auto' },
    persona: { personaId: 'p1', name: 'Helper' },
    memory: { action: 'recall', status: 'hit', recordCount: 1, records: [{ title: 'User prefers concise replies' }] },
    sections: [{ id: 'extra', title: 'Extra', entries: [{ key: 'Route', value: 'default', mono: true }] }],
  },
} satisfies MessageEnvelopeHeaderV1

const formatInput = {
  header: channelHeader,
  context: 'Host CLI instructions --context 0123456789abcdef',
  body: '你好',
} satisfies MessageEnvelopeFormatInputV1

const wire = formatMessageEnvelope(formatInput)
wire satisfies string

const extended = appendEnvelopeContext(wire, '{"attachment":"report.pdf"}')
extended satisfies string

const redacted = redactEnvelopeContext(extended)
redacted satisfies string

const parsed = parseMessageEnvelope(wire)
parsed satisfies ParsedMessageEnvelopeV1

if (parsed.version === 2) {
  parsed.contract satisfies 'cordisx.message-envelope/v1'
  parsed.header.kind satisfies MessageEnvelopeKindV1
  parsed.context satisfies string
  parsed.body satisfies string
  // @ts-expect-error parsed header is readonly
  parsed.header.kind = 'custom'
} else if (parsed.version === 1) {
  parsed.contract satisfies 'cordisx.message-envelope/v1'
  parsed.context satisfies ''
  parsed.header.source?.origin?.source.id satisfies string | undefined
} else {
  parsed.version satisfies 'plain'
  parsed.malformed satisfies true | undefined
  // @ts-expect-error plain messages expose no structured header
  void parsed.header
}

// @ts-expect-error formatMessageEnvelope rejects non-1 wire versions
formatMessageEnvelope({ header: { v: 2, kind: 'host-notice' } })

// @ts-expect-error formatMessageEnvelope computes contextLength from context
formatMessageEnvelope({ header: { kind: 'host-notice', contextLength: 10 } })

// @ts-expect-error unknown kind values are rejected
const invalidKind: MessageEnvelopeKindV1 = 'unknown-kind'
void invalidKind
