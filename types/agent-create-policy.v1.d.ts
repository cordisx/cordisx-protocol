/** A Host-owned policy for creating new Agent Sessions; it grants no access to existing Sessions. */
export interface AgentCreatePermissionPolicyV1 {
  readonly $schema: 'https://raw.githubusercontent.com/cordisx/cordisx-protocol/main/schemas/permission-policy.v6.schema.json'
  readonly schemaVersion: 6
  readonly key: {
    readonly profileId: string
    readonly identity: { readonly source: string; readonly pluginId: string }
    readonly capability: 'agents.create'
    readonly scope: { readonly newSessions: true }
    readonly securityFingerprint: `sha256:${string}`
  }
  readonly policy: 'ask' | 'allow-persistent' | 'deny-persistent'
}
