import type {
  ManagerSettingsNavigationGroupIdV2,
  ManagerSettingsNavigationInsertionGroup,
} from './manager-settings-navigation.v3.js'
import type { PluginRuntimeManifestV16 } from './plugin-manifest.v16.js'
export * from './plugin-manifest.v16.js'

export type PluginManifestActivationV17 = 'on-route' | 'on-startup' | 'on-idle'

export type PluginManifestLocalizedStringV17 = string | Readonly<Record<string, string>>

export type PluginManifestRouteOutletV17 =
  | 'manager.content'
  | 'manager.settings.content'
  | 'main'
  | 'session.content'
  | 'app'

export type PluginManifestContentInsetV17 = 'standard' | 'none'

export type PluginManifestRouteParamScalarV17 = string | number | boolean | null

export interface PluginManifestRouteReferenceV17 {
  readonly id: string
  readonly params?: Readonly<Record<string, PluginManifestRouteParamScalarV17>>
}

export interface PluginManifestManagerNavigationContributionV17 {
  readonly id: string
  readonly group?: ManagerSettingsNavigationInsertionGroup
  readonly navigationGroup?: ManagerSettingsNavigationGroupIdV2
  readonly order?: number
  readonly route: PluginManifestRouteReferenceV17
  readonly title: PluginManifestLocalizedStringV17
  readonly pageTitle?: PluginManifestLocalizedStringV17
  readonly icon?: `host:${string}`
  readonly contentInset?: PluginManifestContentInsetV17
}

export interface PluginManifestRouteContributionV17 {
  readonly id: string
  readonly path: string
  readonly page?: string
  readonly outlet?: PluginManifestRouteOutletV17
  readonly title?: PluginManifestLocalizedStringV17
}

export interface PluginManifestContributionsV17 {
  readonly activation?: PluginManifestActivationV17
  readonly managerNavigation?: readonly PluginManifestManagerNavigationContributionV17[]
  readonly routes?: readonly PluginManifestRouteContributionV17[]
}

export interface PluginRuntimeManifestV17
  extends Omit<PluginRuntimeManifestV16, '$schema' | 'schemaVersion'> {
  readonly $schema: 'https://raw.githubusercontent.com/cordisx/cordisx-protocol/main/schemas/plugin-manifest.v17.schema.json'
  readonly schemaVersion: 17
  /** Optional static UI, route, and activation hints. Decorative only; never grants capabilities or bypasses permission review. */
  readonly contributions?: PluginManifestContributionsV17
}
