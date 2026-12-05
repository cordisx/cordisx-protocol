/** A model target with separate runtime and model-service identities. */
export interface PlatformRuntimeTargetV1<Model> {
  /** Pinned Host workspace. Submit this POSIX cwd unchanged to the returned provider. */
  readonly workspace?: { readonly kind: 'ssh'; readonly cwd: string }
  readonly runtimeId: string
  readonly runtimeLabel: string
  readonly serviceId: string
  readonly serviceLabel: string
  /** The complete Host-issued Platform model, including its opaque routable reference. */
  readonly model: Model
}

export interface PlatformRuntimeCatalogV1<Model> {
  readonly contract: 'cordisx.platform-runtime-catalog/v1'
  readonly schemaVersion: 1
  readonly targets: readonly PlatformRuntimeTargetV1<Model>[]
}

/** An additive capability; older Hosts omit it rather than guessing runtime identity. */
export interface PlatformRuntimeModelsV1<Model, Diagnostic> {
  listRuntimeTargets(): Promise<
    { readonly ok: true; readonly value: PlatformRuntimeCatalogV1<Model> }
      | { readonly ok: false; readonly error: Diagnostic }
  >
}
