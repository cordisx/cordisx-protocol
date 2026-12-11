import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import Ajv2020 from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'

const root = new URL('../', import.meta.url)
const base = 'https://raw.githubusercontent.com/cordisx/cordisx-protocol/main/schemas/'
const ajv = new Ajv2020({ strict: true, allErrors: true, allowUnionTypes: true })
addFormats(ajv)
for (const file of await readdir(new URL('schemas/', root))) {
  if (file.endsWith('.schema.json')) ajv.addSchema(JSON.parse(await readFile(new URL(`schemas/${file}`, root), 'utf8')))
}

const validateManifestV17 = ajv.getSchema(`${base}plugin-manifest.v17.schema.json`)
const validateManifestV16 = ajv.getSchema(`${base}plugin-manifest.v16.schema.json`)
const validatePackageV17 = ajv.getSchema(`${base}plugin-package.v17.schema.json`)
const validatePackageV16 = ajv.getSchema(`${base}plugin-package.v16.schema.json`)

const hasUniqueIds = items => !items || new Set(items.map(item => item.id)).size === items.length
const validManifest = value =>
  validateManifestV17(value)
  && new Set(value.capabilities.map(item => item.name)).size === value.capabilities.length
  && hasUniqueIds(value.contributions?.managerNavigation)
  && hasUniqueIds(value.contributions?.routes)

const fullManifest = {
  $schema: `${base}plugin-manifest.v17.schema.json`,
  schemaVersion: 17,
  id: 'conversations',
  name: 'Conversations',
  capabilities: [
    {
      name: 'ui.extension-points.render',
      required: true,
      scope: { extensionPoints: ['manager.settings.navigation-items', 'manager.content'] },
    },
    { name: 'channel.accounts.connect', required: false, scope: { runtime: 'exact-request' } },
  ],
  services: [],
  contributions: {
    activation: 'on-route',
    managerNavigation: [
      {
        id: 'open-web',
        group: 'after-settings',
        navigationGroup: 'collaboration',
        order: 10,
        route: { id: 'web-chat', params: { tab: 'all' } },
        title: { en: 'Conversations', 'zh-CN': '对话' },
        pageTitle: { en: 'Conversations', 'zh-CN': '对话' },
        icon: 'host:chat',
        contentInset: 'none',
      },
    ],
    routes: [
      {
        id: 'web-chat',
        path: '/manager/extensions/conversations/web-chat',
        page: 'web-chat',
        outlet: 'manager.content',
        title: { en: 'Conversations', 'zh-CN': '对话' },
      },
      {
        id: 'web-chat-session',
        path: '/manager/extensions/conversations/session/:sessionId',
        page: 'web-chat',
        outlet: 'manager.content',
        title: 'Session',
      },
    ],
  },
}

assert.equal(validManifest(fullManifest), true, JSON.stringify(validateManifestV17.errors))

// Backward-compatible minimal v17 manifest without contributions
const minimalManifest = {
  $schema: `${base}plugin-manifest.v17.schema.json`,
  schemaVersion: 17,
  id: 'minimal-plugin',
  capabilities: [],
  services: [],
}
assert.equal(validManifest(minimalManifest), true, JSON.stringify(validateManifestV17.errors))
assert.equal(validManifest({ ...minimalManifest, contributions: {} }), true)

// All closed enum values succeed
for (const activation of ['on-route', 'on-startup', 'on-idle']) {
  assert.equal(validManifest({ ...minimalManifest, contributions: { activation } }), true, activation)
}
assert.equal(validManifest({ ...minimalManifest, contributions: { activation: 'eager' } }), false)

for (const group of ['before-settings', 'after-settings']) {
  assert.equal(
    validManifest({
      ...minimalManifest,
      contributions: {
        managerNavigation: [{ id: 'entry', group, route: { id: 'home' }, title: 'Home' }],
      },
    }),
    true,
    group,
  )
}
assert.equal(
  validManifest({
    ...minimalManifest,
    contributions: {
      managerNavigation: [{ id: 'entry', group: 'sidebar', route: { id: 'home' }, title: 'Home' }],
    },
  }),
  false,
)

for (const navigationGroup of ['resources', 'development', 'collaboration', 'external-accounts', 'other']) {
  assert.equal(
    validManifest({
      ...minimalManifest,
      contributions: {
        managerNavigation: [{ id: 'entry', navigationGroup, route: { id: 'home' }, title: 'Home' }],
      },
    }),
    true,
    navigationGroup,
  )
}
assert.equal(
  validManifest({
    ...minimalManifest,
    contributions: {
      managerNavigation: [{ id: 'entry', navigationGroup: 'unknown', route: { id: 'home' }, title: 'Home' }],
    },
  }),
  false,
)

for (const contentInset of ['standard', 'none']) {
  assert.equal(
    validManifest({
      ...minimalManifest,
      contributions: {
        managerNavigation: [{ id: 'entry', contentInset, route: { id: 'home' }, title: 'Home' }],
      },
    }),
    true,
    contentInset,
  )
}
assert.equal(
  validManifest({
    ...minimalManifest,
    contributions: {
      managerNavigation: [{ id: 'entry', contentInset: 'default', route: { id: 'home' }, title: 'Home' }],
    },
  }),
  false,
)

for (const outlet of ['manager.content', 'manager.settings.content', 'main', 'session.content', 'app']) {
  assert.equal(
    validManifest({
      ...minimalManifest,
      contributions: {
        routes: [{ id: 'home', path: '/manager/extensions/demo/home', outlet }],
      },
    }),
    true,
    outlet,
  )
}
assert.equal(
  validManifest({
    ...minimalManifest,
    contributions: {
      routes: [{ id: 'home', path: '/manager/extensions/demo/home', outlet: 'unknown.outlet' }],
    },
  }),
  false,
)

// Reject invalid icons, localized strings, paths, extra properties, and duplicate IDs
assert.equal(
  validManifest({
    ...minimalManifest,
    contributions: {
      managerNavigation: [{ id: 'entry', icon: 'chat', route: { id: 'home' }, title: 'Home' }],
    },
  }),
  false,
)
assert.equal(
  validManifest({
    ...minimalManifest,
    contributions: {
      managerNavigation: [{ id: 'entry', route: { id: 'home' }, title: '' }],
    },
  }),
  false,
)
assert.equal(
  validManifest({
    ...minimalManifest,
    contributions: {
      managerNavigation: [{ id: 'entry', route: { id: 'home' }, title: {} }],
    },
  }),
  false,
)
assert.equal(
  validManifest({
    ...minimalManifest,
    contributions: {
      managerNavigation: [{ id: 'entry', route: { id: 'home' }, title: { default: 'Home' } }],
    },
  }),
  false,
)
assert.equal(
  validManifest({
    ...minimalManifest,
    contributions: {
      routes: [{ id: 'home', path: 'relative/path' }],
    },
  }),
  false,
)
assert.equal(
  validManifest({
    ...minimalManifest,
    contributions: { activation: 'on-route', extraField: true },
  }),
  false,
)
assert.equal(
  validManifest({
    ...minimalManifest,
    contributions: {
      managerNavigation: [{ id: 'entry', route: { id: 'home' }, title: 'Home', extra: 1 }],
    },
  }),
  false,
)
assert.equal(
  validManifest({
    ...minimalManifest,
    contributions: {
      routes: [{ id: 'home', path: '/home', extra: 1 }],
    },
  }),
  false,
)
assert.equal(
  validManifest({
    ...minimalManifest,
    contributions: {
      managerNavigation: [
        { id: 'dup', route: { id: 'a' }, title: 'A' },
        { id: 'dup', route: { id: 'b' }, title: 'B' },
      ],
    },
  }),
  false,
)
assert.equal(
  validManifest({
    ...minimalManifest,
    contributions: {
      routes: [
        { id: 'dup', path: '/a' },
        { id: 'dup', path: '/b' },
      ],
    },
  }),
  false,
)

// Frozen v16 manifest rejects contributions
assert.equal(
  validateManifestV16({
    ...fullManifest,
    $schema: `${base}plugin-manifest.v16.schema.json`,
    schemaVersion: 16,
  }),
  false,
)

// Package v17 accepts v17 and predecessor manifests; package v16 rejects v17 manifest
const descriptorV17 = {
  $schema: `${base}plugin-package.v17.schema.json`,
  schemaVersion: 17,
  id: 'conversations',
  version: '1.0.3',
  entry: './dist/index.js',
  distribution: { mode: 'explicit-local-v1', signature: 'unsupported' },
  compatibility: { runtimeAbi: 1, protocolSchemas: [fullManifest.$schema] },
  dependencies: [],
  runtimeManifest: {
    path: './runtime-manifest.json',
    schema: fullManifest.$schema,
    digest: 'sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  },
}
assert.equal(validatePackageV17(descriptorV17), true, JSON.stringify(validatePackageV17.errors))
assert.equal(
  validatePackageV17({
    ...descriptorV17,
    compatibility: { runtimeAbi: 1, protocolSchemas: [`${base}plugin-manifest.v16.schema.json`] },
    runtimeManifest: {
      ...descriptorV17.runtimeManifest,
      schema: `${base}plugin-manifest.v16.schema.json`,
    },
  }),
  true,
  JSON.stringify(validatePackageV17.errors),
)
assert.equal(
  validatePackageV16({
    ...descriptorV17,
    $schema: `${base}plugin-package.v16.schema.json`,
    schemaVersion: 16,
  }),
  false,
)

console.log(
  'Plugin manifest/package v17: static contributions, strictness, predecessor rejection and package conformance passed',
)
