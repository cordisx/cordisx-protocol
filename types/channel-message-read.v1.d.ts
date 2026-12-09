/**
 * Optional read-only single-message lookup (`message-get`) for an explicitly
 * selected account and conversation.
 *
 * Modern Hosts govern access by the connected account's platform permissions,
 * configured Channel read policies, and valid input/generation checks rather
 * than enforcing artificial parent-reply-chain (`CHANNEL_MESSAGE_NOT_IN_REPLY_CHAIN`)
 * or single-source-conversation (`CHANNEL_SOURCE_SCOPE_MISMATCH`) hard blocks;
 * behavioral scoping is guided via model prompts.
 */
export interface ChannelMessageReadRequestV1 {
  readonly account: { readonly adapterId: string; readonly accountId: string; readonly tenantId: string }
  readonly conversationId: string
  readonly kind: 'direct' | 'group'
  readonly messageId: string
}
export interface ChannelReferencedMessageV1 {
  readonly messageId: string
  readonly parentId?: string
  readonly type?: string
  readonly sender?: { readonly id?: string; readonly idType?: string; readonly type?: string; readonly name?: string }
  /** Untrusted platform message body, possibly truncated by the Host. */
  readonly content?: string
  readonly truncated?: boolean
}
/**
 * Result of `message-get`. Error `code` remains an open string for backwards
 * compatibility: older Hosts may still return legacy codes such as
 * `CHANNEL_MESSAGE_NOT_IN_REPLY_CHAIN` or `CHANNEL_SOURCE_SCOPE_MISMATCH`.
 */
export type ChannelMessageReadResultV1 =
  | { readonly status: 'ok'; readonly message: ChannelReferencedMessageV1 }
  | { readonly status: 'rejected' | 'unavailable'; readonly code: string }
