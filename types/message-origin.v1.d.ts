export interface MessageOriginIdentityV1 {
  readonly id: string
  readonly label?: string
}
export interface MessageOriginMetadataV1 {
  readonly source: MessageOriginIdentityV1
  readonly sender?: MessageOriginIdentityV1
  readonly chat?: MessageOriginIdentityV1
}
export declare const MESSAGE_ORIGIN_PREFIX: '@cordisx/message/1 '
export declare function parseOriginMessage(raw: string): {
  readonly raw: string
  readonly body: string
  readonly metadata?: MessageOriginMetadataV1
}
export declare function serializeOriginMessage(metadata: MessageOriginMetadataV1, body: string): string
