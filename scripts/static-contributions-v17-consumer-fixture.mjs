/** Installed-package compile witness for the v17 static contributions successor. */
export const staticContributionsV17ConsumerFixture = `
import type {
  PluginManifestContributionsV17,
  PluginRuntimeManifestV17,
} from '@cordisx/protocol/plugin-manifest/v17'
import type { PluginRuntimePackageV17 } from '@cordisx/protocol/plugin-package/v17'
const staticContributionsV17 = {
  activation: 'on-route',
  managerNavigation: [{
    id: 'open-web',
    group: 'after-settings',
    navigationGroup: 'collaboration',
    order: 10,
    route: { id: 'web-chat' },
    title: { en: 'Conversations', 'zh-CN': '对话' },
    pageTitle: { en: 'Conversations', 'zh-CN': '对话' },
    icon: 'host:chat',
    contentInset: 'none',
  }],
  routes: [{
    id: 'web-chat',
    path: '/manager/extensions/conversations/web-chat',
    page: 'web-chat',
    outlet: 'manager.content',
    title: { en: 'Conversations', 'zh-CN': '对话' },
  }],
} satisfies PluginManifestContributionsV17
const staticManifestV17 = {
  $schema: 'https://raw.githubusercontent.com/cordisx/cordisx-protocol/main/schemas/plugin-manifest.v17.schema.json',
  schemaVersion: 17,
  id: 'conversations',
  capabilities: [],
  services: [],
  contributions: staticContributionsV17,
} satisfies PluginRuntimeManifestV17
const staticPackageV17 = {
  $schema: 'https://raw.githubusercontent.com/cordisx/cordisx-protocol/main/schemas/plugin-package.v17.schema.json',
  schemaVersion: 17,
  id: 'conversations',
  version: '1.0.3',
  entry: './dist/index.js',
  distribution: { mode: 'explicit-local-v1', signature: 'unsupported' },
  compatibility: { runtimeAbi: 1, protocolSchemas: [staticManifestV17.$schema] },
  dependencies: [],
  runtimeManifest: {
    path: './runtime-manifest.json',
    schema: staticManifestV17.$schema,
    digest: 'sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  },
} satisfies PluginRuntimePackageV17
void staticPackageV17
`
