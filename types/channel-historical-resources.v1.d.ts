import type { ChannelHistoryAccountV1 } from './channel-remote-history.v1.js'

/**
 * Optional historical resource status/refetch request (`resource-status`,
 * `resource-refetch`) for an explicitly selected account, conversation, message
 * and attachment index.
 *
 * Modern Hosts govern access by the connected account's platform permissions,
 * configured Channel read and explicit resource-read policies, and valid
 * input/generation checks rather than enforcing artificial parent-reply-chain
 * (`CHANNEL_MESSAGE_NOT_IN_REPLY_CHAIN`) or single-source-conversation
 * (`CHANNEL_SOURCE_SCOPE_MISMATCH`) hard blocks; behavioral scoping is guided
 * via model prompts.
 */
export interface ChannelHistoricalResourceRequestV1 {
  readonly account: ChannelHistoryAccountV1
  readonly conversationId: string
  readonly kind: 'direct' | 'group'
  readonly messageId: string
  readonly index: number
}
/** Bounded byte-range read request (`resource-read`) for a prepared historical resource. */
export interface ChannelHistoricalResourceReadRequestV1 extends ChannelHistoricalResourceRequestV1 {
  readonly offset: number
  readonly length: number
}
export type ChannelHistoricalResourceStateV1 = {
  readonly state: 'ready'
  readonly expiresAt: number
  readonly attachment: {
    readonly type: 'attachment'
    readonly handle: string
    readonly mediaType: string
    readonly size: number
    readonly name?: string
  }
} | { readonly state: 'expired' | 'not-prepared' | 'unavailable' }
export interface ChannelHistoricalResourceChunkV1 {
  readonly offset: number
  readonly base64: string
  readonly nextOffset: number
  readonly hasMore: boolean
}
/**
 * Result of `resource-status`, `resource-refetch`, or `resource-read`. Error
 * `code` remains an open string for backwards compatibility: older Hosts may
 * still return legacy codes such as `CHANNEL_MESSAGE_NOT_IN_REPLY_CHAIN` or
 * `CHANNEL_SOURCE_SCOPE_MISMATCH`.
 */
export type ChannelHistoricalResourceResultV1 = {
  readonly status: 'ok'
  readonly messageId: string
  readonly index: number
  readonly type: 'image' | 'file' | 'audio' | 'video'
} & ({ readonly resource: ChannelHistoricalResourceStateV1; readonly chunk?: never } | {
  readonly resource: Extract<ChannelHistoricalResourceStateV1, { readonly state: 'ready' }>
  readonly chunk: ChannelHistoricalResourceChunkV1
}) | { readonly status: 'rejected' | 'unavailable'; readonly code: string }
