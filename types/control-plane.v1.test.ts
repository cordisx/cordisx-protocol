import type {
  ControlPlaneClientV1,
  ControlPlaneErrorEnvelopeV1,
  ControlPlanePluginToggleResultV1,
  ControlPlaneProvidersListResultV1,
  ControlPlaneRuntimesListResultV1,
  ControlPlaneTaskCreateResultV1,
  ControlPlaneTaskEventEnvelopeV1,
  ControlPlaneTaskSendResultV1,
  ControlPlaneTaskSteerResultV1,
} from './control-plane.v1.js'

declare const client: ControlPlaneClientV1

client.runtimes.list().then(result => {
  if (result.ok) {
    result satisfies ControlPlaneRuntimesListResultV1
    const first = result.runtimes[0]
    if (first) {
      first.runtimeId satisfies 'codex' | 'claude-code' | 'agy' | 'dsh' | 'aiden'
      // @ts-expect-error Runtimes snapshot is immutable.
      first.state = 'unavailable'
    }
  } else {
    result satisfies ControlPlaneErrorEnvelopeV1
  }
})

client.tasks.create({
  operationId: 'op-create-1',
  runtimeId: 'codex',
  modelId: 'gpt-5',
  cwd: '/workspace/demo',
  prompt: 'Inspect repository',
  effort: 'high',
}).then(result => {
  if (result.ok) {
    result satisfies ControlPlaneTaskCreateResultV1
    result.task.taskId satisfies string
  }
})

// @ts-expect-error Task creation requires an idempotency operationId.
void client.tasks.create({ runtimeId: 'codex', prompt: 'missing operationId' })

client.tasks.send({
  operationId: 'op-send-1',
  taskId: 'openai::thread-1',
  message: 'Continue with tests',
}).then(result => {
  if (result.ok) result satisfies ControlPlaneTaskSendResultV1
})

client.tasks.steer({
  operationId: 'op-steer-1',
  sessionId: 'thread-1',
  turnId: 'turn-1',
  message: 'Focus on loopback tests',
}).then(result => {
  if (result.ok) result satisfies ControlPlaneTaskSteerResultV1
})

const subscription = client.tasks.events({ taskId: 'openai::thread-1', afterSequence: 0 }, event => {
  event satisfies ControlPlaneTaskEventEnvelopeV1
  event.type satisfies
    | 'task.snapshot'
    | 'turn.started'
    | 'turn.updated'
    | 'turn.completed'
    | 'turn.interrupted'
    | 'turn.failed'
    | 'approval.required'
    | 'approval.resolved'
    | 'heartbeat'
})
subscription.close()

client.providers.list().then(result => {
  if (result.ok) {
    result satisfies ControlPlaneProvidersListResultV1
    const first = result.services[0]
    if (first) {
      // @ts-expect-error Declared provider reads never expose apiKey secrets.
      void first.apiKey
    }
  }
})

client.plugins.enable({ operationId: 'op-plugin-1', pluginId: 'conversations' }).then(result => {
  if (result.ok) result satisfies ControlPlanePluginToggleResultV1
})
