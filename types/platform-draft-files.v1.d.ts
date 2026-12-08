/** A draft location within the Host-derived profile and plugin owner. */
export type PlatformDraftFileScopeV1 =
  | { readonly kind: 'new'; readonly draftId: string }
  | { readonly kind: 'session'; readonly session: { readonly providerId: string; readonly remoteSessionId: string } }

/** File metadata does not contain a local path, URL, or file contents. */
export interface PlatformDraftFileMetadataV1 {
  readonly id: string
  readonly name: string
  readonly mediaType: 'text/plain' | 'image/png' | 'image/jpeg'
  readonly size: number
  readonly sha256: string
}

export type PlatformDraftFileResultV1<T> =
  | { readonly status: 'ok'; readonly value: T }
  | { readonly status: 'conflict'; readonly code: string }
  | { readonly status: 'unavailable'; readonly code: string }
  | { readonly status: 'unknown' }

/** Optional Host-owned storage for user-selected, not-yet-discarded draft files. */
export interface PlatformDraftFilesV1 {
  readonly contract: 'cordisx.platform-draft-files/v1'
  readonly schemaVersion: 1
  list(input: { readonly scope: PlatformDraftFileScopeV1 }): Promise<PlatformDraftFileResultV1<readonly PlatformDraftFileMetadataV1[]>>
  put(input: {
    readonly scope: PlatformDraftFileScopeV1
    readonly file: PlatformDraftFileMetadataV1
    readonly bytes: Uint8Array
  }): Promise<PlatformDraftFileResultV1<PlatformDraftFileMetadataV1>>
  read(input: {
    readonly scope: PlatformDraftFileScopeV1
    readonly id: string
  }): Promise<PlatformDraftFileResultV1<{ readonly file: PlatformDraftFileMetadataV1; readonly bytes: Uint8Array }>>
  move(input: {
    readonly from: PlatformDraftFileScopeV1
    readonly to: PlatformDraftFileScopeV1
    readonly id: string
    readonly expectedSha256: string
  }): Promise<PlatformDraftFileResultV1<PlatformDraftFileMetadataV1>>
  remove(input: {
    readonly scope: PlatformDraftFileScopeV1
    readonly id: string
    readonly expectedSha256: string
  }): Promise<PlatformDraftFileResultV1<null>>
}
