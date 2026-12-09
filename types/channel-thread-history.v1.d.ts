import type { ChannelHistoryAccountV1, ChannelRemoteMessageV1 } from './channel-remote-history.v1.js'

/**
 * Optional read-only topic history request (`thread-history`) for an explicitly
 * selected account, conversation, topic and verified anchor message.
 *
 * Modern Hosts govern access by the connected account's platform permissions,
 * configured Channel read/history policies, anchor/topic verification, and
 * valid input/generation checks rather than enforcing artificial
 * single-source-conversation (`CHANNEL_SOURCE_SCOPE_MISMATCH`) or
 * parent-reply-chain (`CHANNEL_MESSAGE_NOT_IN_REPLY_CHAIN`) hard blocks;
 * behavioral scoping is guided via model prompts.
 */
export interface ChannelThreadHistoryRequestV1 {
  readonly account: ChannelHistoryAccountV1
  readonly conversationId: string
  readonly kind: 'direct' | 'group'
  readonly threadId: string
  readonly anchorMessageId: string
  readonly pageSize?: number
  readonly pageToken?: string
  readonly order?: 'asc' | 'desc'
}
export interface ChannelThreadHistoryPageV1 {
  readonly status: 'ok'
  readonly source: 'remote'
  readonly account: ChannelHistoryAccountV1
  readonly conversation: { readonly id: string; readonly kind: 'direct' | 'group' }
  readonly threadId: string
  readonly anchorMessageId: string
  readonly order: 'asc' | 'desc'
  readonly hasMore: boolean
  readonly pageToken?: string
  readonly messages: readonly ChannelRemoteMessageV1[]
}
/**
 * Result of `thread-history`. Error `code` remains an open string for
 * backwards compatibility: older Hosts may still return legacy codes such as
 * `CHANNEL_SOURCE_SCOPE_MISMATCH`.
 */
export type ChannelThreadHistoryResultV1 = ChannelThreadHistoryPageV1 | {
  readonly status: 'rejected' | 'unavailable'
  readonly code: string
  readonly diagnostic?: { readonly stage: string; readonly httpStatus?: number; readonly platformCode?: number }
}
