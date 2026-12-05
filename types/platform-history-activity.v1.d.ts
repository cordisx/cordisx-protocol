/** Number of native image inputs observed on one user message. Paths and bytes stay private. */
export interface PlatformImageAttachmentSummaryV1 {
  readonly images: number
}

/** Optional metadata on one already-authorized Platform history item. */
export interface PlatformHistoryActivityV1 {
  readonly contract: 'cordisx.platform-history-activity/v1'
  readonly schemaVersion: 1
  readonly kind: 'tool' | 'compaction' | 'error'
  readonly state: 'in-progress' | 'completed' | 'failed' | 'declined' | 'unknown'
  readonly name?: string
  readonly exitCode?: number
}
