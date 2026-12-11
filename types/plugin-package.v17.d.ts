import type { PluginRuntimeManifestV17 } from './plugin-manifest.v17.js'
import type {
  PluginRuntimeManifestForPackageV16,
  PluginRuntimeManifestSchemaForPackageV16,
  PluginRuntimePackageV16,
} from './plugin-package.v16.js'
export * from './plugin-package.v16.js'

export type PluginRuntimeManifestSchemaForPackageV17 =
  | PluginRuntimeManifestSchemaForPackageV16
  | 'https://raw.githubusercontent.com/cordisx/cordisx-protocol/main/schemas/plugin-manifest.v17.schema.json'

export interface PluginRuntimePackageV17
  extends Omit<PluginRuntimePackageV16, '$schema' | 'schemaVersion' | 'runtimeManifest'> {
  readonly $schema: 'https://raw.githubusercontent.com/cordisx/cordisx-protocol/main/schemas/plugin-package.v17.schema.json'
  readonly schemaVersion: 17
  readonly runtimeManifest: {
    readonly path: string
    readonly schema: PluginRuntimeManifestSchemaForPackageV17
    readonly digest: `sha256:${string}`
  }
}

export type PluginRuntimeManifestForPackageV17 = PluginRuntimeManifestForPackageV16 | PluginRuntimeManifestV17
