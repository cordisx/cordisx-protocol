import type { PlatformCreationSettingsV1 } from './platform-creation-settings.v1.js'

/** The v2 envelope adds an explicit speed choice. Inherit by omitting the envelope or using v1. */
export interface PlatformCreationSettingsV2 extends Omit<PlatformCreationSettingsV1, 'contract' | 'schemaVersion'> {
  readonly contract: 'cordisx.platform-creation-settings/v2'
  readonly schemaVersion: 2
  readonly fastMode: boolean
}

export interface PlatformFastModeChangeV1 {
  readonly action: 'configure-fast-mode-v1'
  readonly session: { readonly providerId: string; readonly remoteSessionId: string }
  readonly expectedModelId: string
  readonly fastMode: boolean
}
