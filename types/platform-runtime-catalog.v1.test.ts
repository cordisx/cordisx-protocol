import type { PlatformRuntimeCatalogV1, PlatformRuntimeModelsV1 } from './platform-runtime-catalog.v1.js'

type Model = { ref: { providerId: string; modelId: string }; hostId: string }
type Diagnostic = { code: string }
declare const models: PlatformRuntimeModelsV1<Model, Diagnostic>

models.listRuntimeTargets().then(result => {
  if (result.ok) {
    const catalog: PlatformRuntimeCatalogV1<Model> = result.value
    catalog.contract satisfies 'cordisx.platform-runtime-catalog/v1'
    const target = catalog.targets[0]
    if (target) {
      target.runtimeId satisfies string
      target.serviceId satisfies string
      target.model.ref.modelId satisfies string
      // @ts-expect-error Catalogs are immutable snapshots.
      target.serviceId = 'different'
    }
  } else result.error.code satisfies string
})

const missingIdentities: PlatformRuntimeCatalogV1<Model> = {
  contract: 'cordisx.platform-runtime-catalog/v1',
  schemaVersion: 1,
  // @ts-expect-error Runtime and service identities cannot be omitted.
  targets: [{ model: { ref: { providerId: 'p', modelId: 'm' }, hostId: 'h' } }],
}
void missingIdentities
