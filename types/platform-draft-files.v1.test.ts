import type { PlatformDraftFileScopeV1, PlatformDraftFilesV1 } from './platform-draft-files.v1.js'

const scope: PlatformDraftFileScopeV1 = {
  kind: 'session',
  session: { providerId: 'synthetic', remoteSessionId: 'session-1' },
}
declare const files: PlatformDraftFilesV1
void files.list({ scope })
// @ts-expect-error The Host derives owner identity and plugins cannot select another owner.
void files.list({ scope, owner: 'another-plugin' })
// @ts-expect-error A scope cannot be a bare filesystem path.
const filesystem: PlatformDraftFileScopeV1 = { kind: 'path', path: '/tmp/test' }
void filesystem
