/** Inline user-selected files for one model and one authorized session. */
export interface PlatformTurnFilesV1 {
  readonly contract: 'cordisx.platform-turn-files/v1'
  readonly schemaVersion: 1
  readonly expectedModelId: string
  readonly items: readonly {
    readonly name: string
    readonly mediaType: 'text/plain' | 'image/png' | 'image/jpeg'
    readonly data: string
  }[]
}
