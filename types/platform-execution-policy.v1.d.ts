/** A read-only observation for the exact session in a successful tasks.read response. */
export interface PlatformExecutionPolicyV1 {
  readonly contract: 'cordisx.platform-execution-policy/v1'
  readonly schemaVersion: 1
  readonly access: 'observed'
  /** The first-party Host can review changes to this exact observation. */
  readonly review?: { readonly observationId: string }
  readonly scope: 'read-only' | 'workspace-write' | 'full-access' | 'custom'
  readonly approval: 'untrusted' | 'on-request' | 'on-failure' | 'never' | 'custom'
  readonly reviewer?: 'user' | 'auto-review' | 'guardian'
  readonly networkAccess?: boolean
  readonly namedProfile?: true
  readonly profileKind?: 'built-in' | 'custom'
}

/** A dormant exact task can be explicitly resumed to obtain its native execution settings. */
export type PlatformExecutionPolicyRecoveryV1 = 'resume-to-observe-v1'
