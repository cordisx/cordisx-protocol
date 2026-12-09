import type { ChannelHistoryAccountV1, ChannelRemoteMessageV1 } from './channel-remote-history.v1.js'

/**
 * Optional read-only bounded conversation search request (`message-search`)
 * for an explicitly selected account, conversation and time interval.
 *
 * Modern Hosts govern access by the connected account's platform read/search
 * permissions, configured Channel read/history policies, authoritative hit
 * verification, and valid input/generation checks rather than enforcing an
 * artificial single-source-conversation (`CHANNEL_SOURCE_SCOPE_MISMATCH`) hard
 * block; behavioral scoping is guided via model prompts.
 */
export interface ChannelMessageSearchRequestV1 {
  readonly account: ChannelHistoryAccountV1
  readonly conversationId: string
  readonly kind: 'direct' | 'group'
  readonly query: string
  readonly startTime: string
  readonly endTime: string
  readonly pageSize?: number
  readonly pageToken?: string
}
export interface ChannelMessageSearchPageV1 {
  readonly status: 'ok'
  readonly source: 'remote'
  readonly account: ChannelHistoryAccountV1
  readonly conversation: { readonly id: string; readonly kind: 'direct' | 'group' }
  readonly query: string
  readonly startTime: string
  readonly endTime: string
  readonly hasMore: boolean
  readonly pageToken?: string
  readonly messages: readonly ChannelRemoteMessageV1[]
}
/**
 * Result of `message-search`. Error `code` remains an open string for
 * backwards compatibility: older Hosts may still return legacy codes such as
 * `CHANNEL_SOURCE_SCOPE_MISMATCH`.
 */
export type ChannelMessageSearchResultV1 = ChannelMessageSearchPageV1 | {
  readonly status: 'rejected' | 'unavailable'
  readonly code: string
  readonly diagnostic?: { readonly stage: string; readonly httpStatus?: number; readonly platformCode?: number }
}
