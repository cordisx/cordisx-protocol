import type {
  PluginManifestContributionsV17,
  PluginManifestManagerNavigationContributionV17,
  PluginManifestRouteContributionV17,
  PluginRuntimeManifestV17,
} from './plugin-manifest.v17.js'
import type { PluginRuntimeManifestForPackageV17, PluginRuntimePackageV17 } from './plugin-package.v17.js'

const navItem = {
  id: 'open-web',
  group: 'after-settings',
  navigationGroup: 'collaboration',
  order: 10,
  route: { id: 'web-chat' },
  title: { en: 'Conversations', 'zh-CN': '对话' },
  pageTitle: { en: 'Conversations', 'zh-CN': '对话' },
  icon: 'host:chat',
  contentInset: 'none',
} satisfies PluginManifestManagerNavigationContributionV17

const routeItem = {
  id: 'web-chat',
  path: '/manager/extensions/conversations/web-chat',
  page: 'web-chat',
  outlet: 'manager.content',
  title: { en: 'Conversations', 'zh-CN': '对话' },
} satisfies PluginManifestRouteContributionV17

const contributions = {
  activation: 'on-route',
  managerNavigation: [navItem],
  routes: [routeItem],
} satisfies PluginManifestContributionsV17

const manifest = {
  $schema: 'https://raw.githubusercontent.com/cordisx/cordisx-protocol/main/schemas/plugin-manifest.v17.schema.json',
  schemaVersion: 17,
  id: 'conversations',
  capabilities: [],
  services: [],
  contributions,
} satisfies PluginRuntimeManifestV17

const minimalManifest = {
  $schema: 'https://raw.githubusercontent.com/cordisx/cordisx-protocol/main/schemas/plugin-manifest.v17.schema.json',
  schemaVersion: 17,
  id: 'minimal-plugin',
  capabilities: [],
  services: [],
} satisfies PluginRuntimeManifestV17

manifest satisfies PluginRuntimeManifestForPackageV17
minimalManifest satisfies PluginRuntimeManifestForPackageV17

const descriptor = {
  $schema: 'https://raw.githubusercontent.com/cordisx/cordisx-protocol/main/schemas/plugin-package.v17.schema.json',
  schemaVersion: 17,
  id: 'conversations',
  version: '1.0.3',
  entry: './dist/index.js',
  distribution: { mode: 'explicit-local-v1', signature: 'unsupported' },
  compatibility: { runtimeAbi: 1, protocolSchemas: [manifest.$schema] },
  dependencies: [],
  runtimeManifest: {
    path: './runtime-manifest.json',
    schema: manifest.$schema,
    digest: 'sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  },
} satisfies PluginRuntimePackageV17
void descriptor

const invalidNav = {
  id: 'open-web',
  // @ts-expect-error group is closed to before-settings | after-settings
  group: 'top',
  // @ts-expect-error navigationGroup must belong to manager-settings-navigation-groups v2
  navigationGroup: 'unknown-group',
  route: { id: 'web-chat' },
  title: 'Conversations',
  // @ts-expect-error icon must be a host:* icon token
  icon: 'chat',
  // @ts-expect-error contentInset uses standard | none to match page.v4
  contentInset: 'default',
} satisfies PluginManifestManagerNavigationContributionV17

const invalidRoute = {
  id: 'web-chat',
  path: '/manager/extensions/conversations/web-chat',
  // @ts-expect-error outlet is closed to Host outlets
  outlet: 'unknown.outlet',
} satisfies PluginManifestRouteContributionV17

const invalidContributions = {
  // @ts-expect-error activation is closed to on-route | on-startup | on-idle
  activation: 'eager',
} satisfies PluginManifestContributionsV17

void [invalidNav, invalidRoute, invalidContributions]
