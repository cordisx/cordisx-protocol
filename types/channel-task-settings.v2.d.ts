import type { ChannelTaskDefaultV1, ChannelTaskPermissionV1, ChannelTaskSettingsV1 } from './channel-task-settings.v1.js'

export type ChannelTaskRuntimeV2 = 'codex' | 'claude-code' | 'agy' | 'dsh'
export interface ChannelTaskSettingsV2 extends ChannelTaskSettingsV1 {
  readonly runtime?: ChannelTaskRuntimeV2
  readonly fast?: boolean
  readonly projectId?: string
}
export interface ChannelTaskDefaultV2 extends ChannelTaskDefaultV1 {
  readonly settings: ChannelTaskSettingsV2
}
export interface ChannelTaskPermissionV2 extends Omit<ChannelTaskPermissionV1, 'fields'> {
  readonly fields?: readonly (keyof ChannelTaskSettingsV2)[]
  readonly runtimeIds?: readonly ChannelTaskRuntimeV2[]
  readonly fastModes?: readonly boolean[]
  readonly projectIds?: readonly string[]
}
export interface ChannelTaskConfigV2 {
  readonly externalRuntimePermissions?: 'runtime-managed'
  readonly defaults: ChannelTaskSettingsV2
  readonly scopes: readonly ChannelTaskDefaultV2[]
  readonly permissions: readonly ChannelTaskPermissionV2[]
}
