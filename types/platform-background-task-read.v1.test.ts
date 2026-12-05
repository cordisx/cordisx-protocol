import type { PlatformBackgroundTaskReadV1 } from './platform-background-task-read.v1.js'

type Ref = { providerId: string; remoteSessionId: string }
type Projection = { ref: Ref }
type Diagnostic = { code: string }
declare const task: PlatformBackgroundTaskReadV1<Ref, Projection, Diagnostic>

task.readIfAuthorized({ session: { providerId: 'p', remoteSessionId: 's' } }).then(result => {
  if (result.ok) result.value.ref.remoteSessionId satisfies string
  else result.error.code satisfies string
})
// @ts-expect-error A bare session ID cannot identify a Platform session.
task.readIfAuthorized({ session: 's' })
