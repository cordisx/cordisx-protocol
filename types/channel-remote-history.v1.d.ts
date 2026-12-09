/**
 * Version 1 of the optional, read-only remote Channel history operation (`remote-history`).
 *
 * Modern Hosts govern access by the connected account's platform permissions,
 * configured Channel read/history policies, and valid input/generation checks
 * rather than enforcing an artificial single-source-conversation
 * (`CHANNEL_SOURCE_SCOPE_MISMATCH`) hard block; behavioral scoping is guided
 * via model prompts.
 */
export interface ChannelHistoryAccountV1 {
  readonly adapterId: string
  readonly accountId: string
  readonly tenantId: string
}
export interface ChannelRemoteHistoryRequestV1 {
  readonly account: ChannelHistoryAccountV1
  readonly conversationId: string
  readonly kind: 'direct' | 'group'
  /** Decimal Unix seconds. The start must precede the end. */
  readonly startTime: string
  readonly endTime: string
  readonly pageSize?: number
  readonly pageToken?: string
  readonly order?: 'asc' | 'desc'
}
export interface ChannelHistoryParticipantV1 {
  readonly id: string
  readonly idType: string
  readonly name?: string
  readonly tenantId?: string
}
export interface ChannelRemoteMessageV1 {
  readonly messageId?: string
  readonly type?: string
  readonly createTime?: string
  readonly deleted?: boolean
  readonly updated?: boolean
  readonly content?: string
  readonly threadId?: string
  readonly rootId?: string
  readonly parentId?: string
  readonly sender?: ChannelHistoryParticipantV1 & { readonly type: string }
  readonly mentions: readonly (ChannelHistoryParticipantV1 & { readonly key: string })[]
}
export interface ChannelRemoteHistoryPageV1 {
  readonly status: 'ok'
  readonly source: 'remote'
  readonly account: ChannelHistoryAccountV1
  readonly conversation: { readonly id: string; readonly kind: 'direct' | 'group' }
  readonly startTime: string
  readonly endTime: string
  readonly order: 'asc' | 'desc'
  readonly hasMore: boolean
  readonly pageToken?: string
  readonly messages: readonly ChannelRemoteMessageV1[]
}
/**
 * Result of `remote-history`. Error `code` remains an open string for
 * backwards compatibility: older Hosts may still return legacy codes such as
 * `CHANNEL_SOURCE_SCOPE_MISMATCH`.
 */
export type ChannelRemoteHistoryResultV1 = ChannelRemoteHistoryPageV1 | {
  readonly status: 'rejected' | 'unavailable'
  readonly code: string
  readonly diagnostic?: { readonly stage: string; readonly httpStatus?: number; readonly platformCode?: number }
}
