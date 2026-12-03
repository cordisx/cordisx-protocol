export interface PlatformModelChangeV1 {
  readonly action: 'configure-model-v1'
  readonly session: { readonly providerId: string; readonly remoteSessionId: string }
  readonly modelId: string
  readonly expectedModelId: string
  readonly effort?: string
}
