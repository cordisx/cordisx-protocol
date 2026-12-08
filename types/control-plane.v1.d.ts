/**
 * Unified Agent Control Plane v1 (`@cordisx/protocol/control-plane/v1`).
 *
 * Defines the symmetrical Host control-plane contract across the four unified
 * resource domains (`runtimes`, `tasks`, `providers`, `plugins`), idempotency
 * `operationId`, structured error envelopes, and SSE task event streams.
 */

export type ControlPlaneOperationIdV1 = string

export type ControlPlaneRuntimeIdV1 = 'codex' | 'claude-code' | 'agy' | 'dsh' | 'aiden'

export type ControlPlaneReasoningEffortV1 = 'minimal' | 'low' | 'medium' | 'high' | 'xhigh' | 'max'

export type ControlPlaneProtocolIdV1 =
  | 'anthropic-messages'
  | 'openai-responses'
  | 'openai-completions'
  | 'google-generative-ai'

export type ControlPlaneErrorCodeV1 =
  | 'unauthorized'
  | 'forbidden-origin'
  | 'invalid-request'
  | 'operation-conflict'
  | 'runtime-unavailable'
  | 'provider-unavailable'
  | 'model-unavailable'
  | 'workspace-unavailable'
  | 'task-not-found'
  | 'turn-not-active'
  | 'turn-changed'
  | 'task-busy'
  | 'unsupported-operation'
  | 'plugin-not-found'
  | 'permission-review-required'
  | 'revision-conflict'
  | 'reconciliation-required'
  | 'internal-error'

export interface ControlPlaneErrorDetailV1 {
  readonly code: ControlPlaneErrorCodeV1
  readonly message: string
  readonly retryable: boolean
  readonly operationId?: ControlPlaneOperationIdV1
}

export interface ControlPlaneErrorEnvelopeV1 {
  readonly contract: 'cordisx.control-plane.error/v1'
  readonly schemaVersion: 1
  readonly ok: false
  readonly error: ControlPlaneErrorDetailV1
}

export type ControlPlaneResultV1<Value> = Value | ControlPlaneErrorEnvelopeV1

export type ControlPlaneWorkspaceBindingV1 =
  | {
    readonly kind: 'local'
    readonly cwd: string
  }
  | {
    readonly kind: 'ssh'
    readonly workspaceId: string
    readonly cwd: string
    readonly label?: string
    readonly host?: string
    readonly port?: number
    readonly user?: string
  }

// ---------------------------------------------------------------------------
// Domain 1: Runtimes (`runtimes.list`)
// ---------------------------------------------------------------------------

export interface ControlPlaneRuntimeCapabilitiesV1 {
  readonly create: boolean
  readonly send: boolean
  readonly steer: boolean
  readonly interrupt: boolean
  readonly resume: boolean
  readonly events: boolean
  readonly sshWorkspace: boolean
}

export interface ControlPlaneRuntimeDescriptorV1 {
  readonly runtimeId: ControlPlaneRuntimeIdV1
  readonly label: string
  readonly state: 'ready' | 'unavailable'
  readonly capabilities: ControlPlaneRuntimeCapabilitiesV1
  readonly diagnostic?: string
}

export interface ControlPlaneModelCapabilityV1 {
  readonly modelId: string
  readonly label: string
  readonly isDefault?: boolean
  readonly supportsFastMode?: boolean
  readonly supportsImageInput?: boolean
  readonly reasoningEfforts?: readonly ControlPlaneReasoningEffortV1[]
  readonly defaultReasoningEffort?: ControlPlaneReasoningEffortV1
}

export interface ControlPlaneRuntimeTargetV1 {
  readonly runtimeId: ControlPlaneRuntimeIdV1
  readonly runtimeLabel: string
  readonly providerId: string
  readonly serviceId: string
  readonly serviceLabel: string
  readonly workspace?: ControlPlaneWorkspaceBindingV1
  readonly model: ControlPlaneModelCapabilityV1
}

export interface ControlPlaneSshWorkspaceSummaryV1 {
  readonly id: string
  readonly label: string
  readonly host: string
  readonly port: number
  readonly user: string
  readonly cwd: string
  readonly modelProvider: string
  readonly state: 'ready' | 'unavailable'
  readonly diagnostic?: string
}

export interface ControlPlaneRuntimesListResultV1 {
  readonly contract: 'cordisx.control-plane.runtimes/v1'
  readonly schemaVersion: 1
  readonly ok: true
  readonly runtimes: readonly ControlPlaneRuntimeDescriptorV1[]
  readonly targets: readonly ControlPlaneRuntimeTargetV1[]
  readonly sshWorkspaces: readonly ControlPlaneSshWorkspaceSummaryV1[]
}

// ---------------------------------------------------------------------------
// Domain 2: Tasks (`tasks.list|get|create|send|steer|interrupt|resume|events`)
// ---------------------------------------------------------------------------

export interface ControlPlaneTaskSummaryV1 {
  readonly taskId: string
  readonly runtimeId: ControlPlaneRuntimeIdV1
  readonly providerId: string
  readonly sessionId: string
  readonly modelId: string
  readonly cwd: string
  readonly workspace: ControlPlaneWorkspaceBindingV1
  readonly title?: string
  readonly state: 'active' | 'archived' | 'deleted' | 'unknown'
  readonly turnState?: 'idle' | 'in-progress' | 'unknown'
  readonly activeTurnId?: string
  readonly reasoningEffort?: ControlPlaneReasoningEffortV1
  readonly fastMode?: boolean
  readonly createdAt?: string
  readonly updatedAt?: string
}

export interface ControlPlaneTurnItemV1 {
  readonly id: string
  readonly kind: 'user-message' | 'assistant-message' | 'reasoning' | 'tool' | 'unknown'
  readonly text?: string
}

export interface ControlPlaneTurnProjectionV1 {
  readonly id: string
  readonly state: 'in-progress' | 'completed' | 'interrupted' | 'failed' | 'unknown'
  readonly items: readonly ControlPlaneTurnItemV1[]
}

export interface ControlPlaneTaskDetailV1 extends ControlPlaneTaskSummaryV1 {
  readonly connectionState?: 'ready' | 'resume-required'
  readonly turns: readonly ControlPlaneTurnProjectionV1[]
}

export interface ControlPlaneTaskListRequestV1 {
  readonly runtimeId?: ControlPlaneRuntimeIdV1
  readonly providerIds?: readonly string[]
  readonly cwd?: string
  readonly searchTerm?: string
  readonly cursor?: string
  readonly limit?: number
}

export interface ControlPlaneTaskListResultV1 {
  readonly contract: 'cordisx.control-plane.tasks-list/v1'
  readonly schemaVersion: 1
  readonly ok: true
  readonly tasks: readonly ControlPlaneTaskSummaryV1[]
  readonly nextCursor?: string
}

export interface ControlPlaneTaskLookupV1 {
  readonly taskId?: string
  readonly sessionId?: string
  readonly providerId?: string
  readonly runtimeId?: ControlPlaneRuntimeIdV1
}

export interface ControlPlaneTaskGetResultV1 {
  readonly contract: 'cordisx.control-plane.task-detail/v1'
  readonly schemaVersion: 1
  readonly ok: true
  readonly task: ControlPlaneTaskDetailV1
}

export interface ControlPlaneTaskCreateRequestV1 {
  readonly operationId: ControlPlaneOperationIdV1
  readonly runtimeId?: ControlPlaneRuntimeIdV1
  readonly providerId?: string
  readonly serviceId?: string
  readonly modelId?: string
  readonly cwd?: string
  readonly sshWorkspaceId?: string
  readonly prompt?: string
  readonly effort?: ControlPlaneReasoningEffortV1
  readonly fastMode?: boolean
  readonly title?: string
}

export interface ControlPlaneTaskCreateResultV1 {
  readonly contract: 'cordisx.control-plane.task-create/v1'
  readonly schemaVersion: 1
  readonly ok: true
  readonly operationId: ControlPlaneOperationIdV1
  readonly repeated?: boolean
  readonly status: 'created' | 'created-initial-turn-failed'
  readonly task: ControlPlaneTaskSummaryV1
  readonly turnId?: string
  readonly initialTurnError?: ControlPlaneErrorDetailV1
}

export interface ControlPlaneTaskSendRequestV1 extends ControlPlaneTaskLookupV1 {
  readonly operationId: ControlPlaneOperationIdV1
  readonly message: string
}

export interface ControlPlaneTaskSendResultV1 {
  readonly contract: 'cordisx.control-plane.task-send/v1'
  readonly schemaVersion: 1
  readonly ok: true
  readonly operationId: ControlPlaneOperationIdV1
  readonly repeated?: boolean
  readonly status: 'accepted'
  readonly taskId: string
  readonly runtimeId: ControlPlaneRuntimeIdV1
  readonly providerId: string
  readonly sessionId: string
  readonly turnId: string
}

export interface ControlPlaneTaskSteerRequestV1 extends ControlPlaneTaskLookupV1 {
  readonly operationId: ControlPlaneOperationIdV1
  readonly turnId?: string
  readonly message: string
}

export interface ControlPlaneTaskSteerResultV1 {
  readonly contract: 'cordisx.control-plane.task-steer/v1'
  readonly schemaVersion: 1
  readonly ok: true
  readonly operationId: ControlPlaneOperationIdV1
  readonly repeated?: boolean
  readonly status: 'accepted'
  readonly taskId: string
  readonly runtimeId: ControlPlaneRuntimeIdV1
  readonly providerId: string
  readonly sessionId: string
  readonly turnId: string
}

export interface ControlPlaneTaskInterruptRequestV1 extends ControlPlaneTaskLookupV1 {
  readonly operationId?: ControlPlaneOperationIdV1
  readonly turnId?: string
}

export interface ControlPlaneTaskInterruptResultV1 {
  readonly contract: 'cordisx.control-plane.task-interrupt/v1'
  readonly schemaVersion: 1
  readonly ok: true
  readonly operationId?: ControlPlaneOperationIdV1
  readonly repeated?: boolean
  readonly status: 'interrupted'
  readonly taskId: string
  readonly runtimeId: ControlPlaneRuntimeIdV1
  readonly providerId: string
  readonly sessionId: string
  readonly turnId: string
}

export interface ControlPlaneTaskResumeRequestV1 extends ControlPlaneTaskLookupV1 {
  readonly operationId?: ControlPlaneOperationIdV1
}

export interface ControlPlaneTaskResumeResultV1 {
  readonly contract: 'cordisx.control-plane.task-resume/v1'
  readonly schemaVersion: 1
  readonly ok: true
  readonly operationId?: ControlPlaneOperationIdV1
  readonly repeated?: boolean
  readonly status: 'resumed'
  readonly task: ControlPlaneTaskSummaryV1
}

export type ControlPlaneTaskEventTypeV1 =
  | 'task.snapshot'
  | 'turn.started'
  | 'turn.updated'
  | 'turn.completed'
  | 'turn.interrupted'
  | 'turn.failed'
  | 'approval.required'
  | 'approval.resolved'
  | 'heartbeat'

export interface ControlPlaneApprovalProjectionV1 {
  readonly approvalId: string
  readonly kind: 'command' | 'file-change' | 'external-action' | 'other'
  readonly state: 'pending' | 'resolved'
  readonly outcome?: 'approved' | 'denied' | 'expired' | 'cancelled'
}

export interface ControlPlaneTaskEventEnvelopeV1 {
  readonly contract: 'cordisx.control-plane.task-event/v1'
  readonly schemaVersion: 1
  readonly eventId: string
  readonly sequence: number
  readonly observedAt: string
  readonly taskId: string
  readonly runtimeId: ControlPlaneRuntimeIdV1
  readonly providerId: string
  readonly sessionId: string
  readonly type: ControlPlaneTaskEventTypeV1
  readonly turnId?: string
  readonly task?: ControlPlaneTaskDetailV1
  readonly outputText?: string
  readonly failure?: ControlPlaneErrorDetailV1
  readonly approval?: ControlPlaneApprovalProjectionV1
}

// ---------------------------------------------------------------------------
// Domain 3: Model Service Providers (`providers.list|save|verify`)
// ---------------------------------------------------------------------------

export interface ControlPlaneProviderValidationIssueV1 {
  readonly code:
    | 'self-loop-endpoint'
    | 'missing-environment-variable'
    | 'upstream-unreachable'
    | 'upstream-rejected'
  readonly message: string
  readonly variable?: string
  readonly httpStatus?: number
}

export interface ControlPlaneDeclaredProviderViewV1 {
  readonly id: string
  readonly displayName: string
  readonly baseUrl: string
  readonly apiKeyEnv: string
  readonly protocols: readonly ControlPlaneProtocolIdV1[]
  readonly runtimeProtocols?: {
    readonly agy?: ControlPlaneProtocolIdV1
    readonly dsh?: ControlPlaneProtocolIdV1
  }
  readonly codexModels: readonly string[]
  readonly claudeModels: readonly string[]
  readonly sharedModels: readonly string[]
  readonly agyModels: readonly string[]
  readonly dshModels: readonly string[]
  readonly enabled: boolean
  readonly keyConfigured: boolean
  readonly fixedHttpHeaderNames?: readonly string[]
  readonly envHttpHeaders?: Readonly<Record<string, string>>
  readonly validationIssues?: readonly ControlPlaneProviderValidationIssueV1[]
}

export interface ControlPlaneManagedProviderViewV1 {
  readonly providerId: string
  readonly pluginId: string
  readonly title: string
  readonly models: readonly { readonly id: string; readonly label: string }[]
}

export interface ControlPlaneProvidersListResultV1 {
  readonly contract: 'cordisx.control-plane.providers/v1'
  readonly schemaVersion: 1
  readonly ok: true
  readonly revision: string
  readonly services: readonly ControlPlaneDeclaredProviderViewV1[]
  readonly managedProviders: readonly ControlPlaneManagedProviderViewV1[]
}

export interface ControlPlaneProviderSaveInputV1 {
  readonly id: string
  readonly displayName: string
  readonly baseUrl: string
  readonly protocols: readonly ControlPlaneProtocolIdV1[]
  readonly runtimeProtocols?: {
    readonly agy?: ControlPlaneProtocolIdV1
    readonly dsh?: ControlPlaneProtocolIdV1
  }
  readonly codexModels: readonly string[]
  readonly claudeModels: readonly string[]
  readonly sharedModels?: readonly string[]
  readonly agyModels?: readonly string[]
  readonly dshModels?: readonly string[]
  readonly enabled: boolean
  readonly apiKey?: string
}

export interface ControlPlaneProvidersSaveRequestV1 {
  readonly operationId?: ControlPlaneOperationIdV1
  readonly expectedRevision: string
  readonly services: readonly ControlPlaneProviderSaveInputV1[]
}

export interface ControlPlaneProvidersSaveResultV1 {
  readonly contract: 'cordisx.control-plane.providers-save/v1'
  readonly schemaVersion: 1
  readonly ok: true
  readonly operationId?: ControlPlaneOperationIdV1
  readonly repeated?: boolean
  readonly status: 'applied'
  readonly applies: 'app-restart'
  readonly revision: string
}

export interface ControlPlaneProvidersVerifyRequestV1 {
  readonly providerId?: string
  readonly probeUpstream?: boolean
}

export interface ControlPlaneProviderVerificationItemV1 {
  readonly providerId: string
  readonly displayName: string
  readonly enabled: boolean
  readonly keyConfigured: boolean
  readonly ready: boolean
  readonly issues: readonly ControlPlaneProviderValidationIssueV1[]
}

export interface ControlPlaneProvidersVerifyResultV1 {
  readonly contract: 'cordisx.control-plane.providers-verify/v1'
  readonly schemaVersion: 1
  readonly ok: true
  readonly allReady: boolean
  readonly results: readonly ControlPlaneProviderVerificationItemV1[]
}

// ---------------------------------------------------------------------------
// Domain 4: Plugins (`plugins.list|enable|disable`)
// ---------------------------------------------------------------------------

export interface ControlPlanePluginViewV1 {
  readonly id: string
  readonly name: string
  readonly version: string
  readonly digest: string
  readonly enabled: boolean
  readonly status: 'active' | 'disabled' | 'pending-activation' | 'unavailable-in-service-mode' | 'failed'
  readonly canonicalSource?: string
  readonly dependencies: readonly string[]
  readonly dependents: readonly string[]
}

export interface ControlPlanePluginsListResultV1 {
  readonly contract: 'cordisx.control-plane.plugins/v1'
  readonly schemaVersion: 1
  readonly ok: true
  readonly profileId: string
  readonly revision: number
  readonly activationRevision: number
  readonly runtime: {
    readonly kind: 'active' | 'inactive'
    readonly runtimeGeneration?: string
    readonly mode?: 'service'
    readonly pendingActivation?: boolean
  }
  readonly plugins: readonly ControlPlanePluginViewV1[]
}

export interface ControlPlanePluginToggleRequestV1 {
  readonly operationId?: ControlPlaneOperationIdV1
  readonly pluginId: string
}

export interface ControlPlanePluginToggleResultV1 {
  readonly contract: 'cordisx.control-plane.plugin-mutation/v1'
  readonly schemaVersion: 1
  readonly ok: true
  readonly operationId?: ControlPlaneOperationIdV1
  readonly repeated?: boolean
  readonly status: 'applied'
  readonly action: 'enable' | 'disable'
  readonly pluginId: string
  readonly pendingActivation: boolean
  readonly revision: number
  readonly activationRevision: number
}

// ---------------------------------------------------------------------------
// Symmetrical Client / Service Interface
// ---------------------------------------------------------------------------

export interface ControlPlaneClientV1 {
  readonly runtimes: {
    list(): Promise<ControlPlaneResultV1<ControlPlaneRuntimesListResultV1>>
  }
  readonly tasks: {
    list(input?: ControlPlaneTaskListRequestV1): Promise<ControlPlaneResultV1<ControlPlaneTaskListResultV1>>
    get(input: ControlPlaneTaskLookupV1): Promise<ControlPlaneResultV1<ControlPlaneTaskGetResultV1>>
    create(input: ControlPlaneTaskCreateRequestV1): Promise<ControlPlaneResultV1<ControlPlaneTaskCreateResultV1>>
    send(input: ControlPlaneTaskSendRequestV1): Promise<ControlPlaneResultV1<ControlPlaneTaskSendResultV1>>
    steer(input: ControlPlaneTaskSteerRequestV1): Promise<ControlPlaneResultV1<ControlPlaneTaskSteerResultV1>>
    interrupt(
      input: ControlPlaneTaskInterruptRequestV1,
    ): Promise<ControlPlaneResultV1<ControlPlaneTaskInterruptResultV1>>
    resume(input: ControlPlaneTaskResumeRequestV1): Promise<ControlPlaneResultV1<ControlPlaneTaskResumeResultV1>>
    events(
      input: ControlPlaneTaskLookupV1 & { readonly afterSequence?: number },
      onEvent: (event: ControlPlaneTaskEventEnvelopeV1) => void,
    ): { close(): void }
  }
  readonly providers: {
    list(): Promise<ControlPlaneResultV1<ControlPlaneProvidersListResultV1>>
    save(input: ControlPlaneProvidersSaveRequestV1): Promise<ControlPlaneResultV1<ControlPlaneProvidersSaveResultV1>>
    verify(
      input?: ControlPlaneProvidersVerifyRequestV1,
    ): Promise<ControlPlaneResultV1<ControlPlaneProvidersVerifyResultV1>>
  }
  readonly plugins: {
    list(): Promise<ControlPlaneResultV1<ControlPlanePluginsListResultV1>>
    enable(input: ControlPlanePluginToggleRequestV1): Promise<ControlPlaneResultV1<ControlPlanePluginToggleResultV1>>
    disable(input: ControlPlanePluginToggleRequestV1): Promise<ControlPlaneResultV1<ControlPlanePluginToggleResultV1>>
  }
}
