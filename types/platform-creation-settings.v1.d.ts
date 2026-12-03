export interface PlatformCreationSettingsV1 {
  readonly contract: 'cordisx.platform-creation-settings/v1'
  readonly schemaVersion: 1
  readonly reasoningEffort?: string
  readonly disableMcp?: 'configured' | readonly string[]
  readonly disableTools?: readonly { readonly server: string; readonly tools: readonly string[] }[]
  readonly reviewMcp?: true
}
