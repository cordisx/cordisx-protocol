import type { ChannelTaskConfigV1 } from './channel-task-settings.v1.js'
import type { ChannelTaskConfigV2 } from './channel-task-settings.v2.js'
const v1: ChannelTaskConfigV1 = { defaults: { model: 'm' }, scopes: [], permissions: [] }
const migrated: ChannelTaskConfigV2 = v1
const v2: ChannelTaskConfigV2 = {
  externalRuntimePermissions: 'runtime-managed',
  defaults: { runtime: 'agy', providerId: 'service', model: 'm', fast: false },
  scopes: [{ id: 'group', settings: { runtime: 'dsh', projectId: 'project' } }],
  permissions: [{ id: 'owner', effect: 'allow', fields: ['runtime'], runtimeIds: ['agy', 'dsh'] }],
}
void migrated
void v2
