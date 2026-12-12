import type { MessageOriginMetadataV1 } from './message-origin.v1.js'

export type MessageEnvelopeKindV1 =
  | 'channel-incoming'
  | 'channel-reaction'
  | 'host-notice'
  | 'agent-delegated'
  | 'continuation'
  | 'chatroom-assignment'
  | 'origin-tagged'
  | 'custom'

export type MessageEnvelopeConversationKindV1 = 'direct' | 'group' | 'thread' | 'unknown'
export type MessageEnvelopeFileKindV1 = 'image' | 'file' | 'audio' | 'video' | 'reference'
export type MessageEnvelopeFileStatusV1 = 'ready' | 'unavailable'
export type MessageEnvelopeSummaryToneV1 = 'neutral' | 'info' | 'warning'

export interface MessageEnvelopeChannelSourceV1 {
  readonly adapterId: string
  readonly platform?: string
  readonly accountId?: string
  readonly tenantId?: string
  readonly conversationId?: string
  readonly conversationKind?: MessageEnvelopeConversationKindV1
  readonly conversationName?: string
  readonly threadId?: string
  readonly messageId?: string
  readonly eventId?: string
}

export interface MessageEnvelopeSenderV1 {
  readonly id?: string
  readonly name?: string
  readonly role?: string
  readonly avatarUrl?: string
  readonly mentionedBot?: boolean
}

export interface MessageEnvelopeOriginSessionV1 {
  readonly runtimeId?: string
  readonly providerId?: string
  readonly sessionId: string
  readonly turnId?: string
  readonly label?: string
}

export interface MessageEnvelopeChatroomSourceV1 {
  readonly roomId: string
  readonly memberId?: string
  readonly label?: string
  readonly role?: string
  readonly runId?: string
}

export interface MessageEnvelopeSourceV1 {
  readonly channel?: MessageEnvelopeChannelSourceV1
  readonly sender?: MessageEnvelopeSenderV1
  readonly originSession?: MessageEnvelopeOriginSessionV1
  readonly chatroom?: MessageEnvelopeChatroomSourceV1
  readonly origin?: MessageOriginMetadataV1
}

export interface MessageEnvelopeFileV1 {
  readonly name: string
  readonly path?: string
  readonly mediaType?: string
  readonly size?: number
  readonly kind: MessageEnvelopeFileKindV1
  readonly status?: MessageEnvelopeFileStatusV1
}

export interface MessageEnvelopeQuotedMessageV1 {
  readonly messageId?: string
  readonly parentId?: string
  readonly senderId?: string
  readonly senderName?: string
  readonly excerpt?: string
  readonly sentAt?: string
}

export interface MessageEnvelopeMentionV1 {
  readonly id: string
  readonly name?: string
  readonly key?: string
}

export interface MessageEnvelopeNoticeV1 {
  readonly code: string
  readonly reminder?: number
  readonly finishSeconds?: number
}

export interface MessageEnvelopeSummaryV1 {
  readonly title?: string
  readonly subtitle?: string
  readonly tone?: MessageEnvelopeSummaryToneV1
}

export interface MessageEnvelopeChannelConfigDetailsV1 {
  readonly autoReplyEnabled?: boolean
  readonly replyMode?: string
  readonly fallbackMode?: string
  readonly routingPolicy?: string
  readonly profile?: string
}

export interface MessageEnvelopePersonaDetailsV1 {
  readonly personaId?: string
  readonly name?: string
  readonly revision?: string
  readonly styleSummary?: string
}

export interface MessageEnvelopeMemoryRecordV1 {
  readonly id?: string
  readonly title: string
  readonly kind?: string
}

export interface MessageEnvelopeMemoryDetailsV1 {
  readonly action?: string
  readonly status?: string
  readonly audience?: string
  readonly recordCount?: number
  readonly records?: readonly MessageEnvelopeMemoryRecordV1[]
}

export interface MessageEnvelopeContinuationDetailsV1 {
  readonly mode?: string
  readonly sourceSessionId?: string
  readonly sourceRuntime?: string
  readonly goal?: string
  readonly remaining?: string
}

export interface MessageEnvelopeReactionDetailsV1 {
  readonly action: string
  readonly emojiType: string
  readonly targetMessageId?: string
  readonly targetExcerpt?: string
}

export interface MessageEnvelopeDetailEntryV1 {
  readonly key: string
  readonly value: string
  readonly mono?: boolean
}

export interface MessageEnvelopeDetailSectionV1 {
  readonly id: string
  readonly title: string
  readonly entries: readonly MessageEnvelopeDetailEntryV1[]
}

export interface MessageEnvelopeDetailsV1 {
  readonly channelConfig?: MessageEnvelopeChannelConfigDetailsV1
  readonly persona?: MessageEnvelopePersonaDetailsV1
  readonly memory?: MessageEnvelopeMemoryDetailsV1
  readonly continuation?: MessageEnvelopeContinuationDetailsV1
  readonly reaction?: MessageEnvelopeReactionDetailsV1
  readonly sections?: readonly MessageEnvelopeDetailSectionV1[]
}

export interface MessageEnvelopeHeaderV1 {
  readonly v: 1
  readonly kind: MessageEnvelopeKindV1
  readonly customKind?: string
  readonly contextLength?: number
  readonly operationId?: string
  readonly receivedAt?: string
  readonly source?: MessageEnvelopeSourceV1
  readonly files?: readonly MessageEnvelopeFileV1[]
  readonly quoted?: MessageEnvelopeQuotedMessageV1
  readonly mentions?: readonly MessageEnvelopeMentionV1[]
  readonly notice?: MessageEnvelopeNoticeV1
  readonly summary?: MessageEnvelopeSummaryV1
  readonly details?: MessageEnvelopeDetailsV1
}

export interface MessageEnvelopeFormatInputV1 {
  readonly header: Omit<MessageEnvelopeHeaderV1, 'v' | 'contextLength'> & { readonly v?: 1 }
  readonly context?: string
  readonly body?: string
}

export interface ParsedMessageEnvelopeV2ResultV1 {
  readonly version: 2
  readonly contract: 'cordisx.message-envelope/v1'
  readonly raw: string
  readonly header: MessageEnvelopeHeaderV1
  readonly context: string
  readonly body: string
}

export interface ParsedMessageEnvelopeV1ResultV1 {
  readonly version: 1
  readonly contract: 'cordisx.message-envelope/v1'
  readonly raw: string
  readonly header: MessageEnvelopeHeaderV1
  readonly context: ''
  readonly body: string
}

export interface ParsedPlainMessageEnvelopeV1 {
  readonly version: 'plain'
  readonly raw: string
  readonly body: string
  readonly malformed?: true
}

export type ParsedMessageEnvelopeV1 =
  | ParsedMessageEnvelopeV2ResultV1
  | ParsedMessageEnvelopeV1ResultV1
  | ParsedPlainMessageEnvelopeV1

export declare const MESSAGE_ENVELOPE_PREFIX: '@cordisx/message/2 '
export declare const MESSAGE_ENVELOPE_CONTRACT: 'cordisx.message-envelope/v1'
export declare const MESSAGE_ENVELOPE_MAX_HEADER_LENGTH: 16384

export declare function formatMessageEnvelope(input: MessageEnvelopeFormatInputV1): string
export declare function parseMessageEnvelope(raw: string): ParsedMessageEnvelopeV1
export declare function appendEnvelopeContext(raw: string, extraContext: string): string
export declare function redactEnvelopeContext(text: string): string
