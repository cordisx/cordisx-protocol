import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import Ajv from 'ajv/dist/2020.js'

const load = async name => JSON.parse(await readFile(new URL(`../schemas/${name}.v1.schema.json`, import.meta.url)))

const ajv = new Ajv({ strict: true })
const commonSchema = await load('control-plane-common')
const runtimesSchema = await load('control-plane-runtimes')
const tasksSchema = await load('control-plane-tasks')
const providersSchema = await load('control-plane-providers')
const pluginsSchema = await load('control-plane-plugins')

for (const schema of [commonSchema, runtimesSchema, tasksSchema, providersSchema, pluginsSchema]) {
  ajv.addSchema(schema)
}

const validateError = ajv.getSchema(commonSchema.$id)
const validateRuntimes = ajv.getSchema(runtimesSchema.$id)
const validateTasks = ajv.getSchema(tasksSchema.$id)
const validateProviders = ajv.getSchema(providersSchema.$id)
const validatePlugins = ajv.getSchema(pluginsSchema.$id)
const validateCreateReq = ajv.getSchema(`${tasksSchema.$id}#/$defs/taskCreateRequest`)
const validateSteerReq = ajv.getSchema(`${tasksSchema.$id}#/$defs/taskSteerRequest`)
const validateProviderSaveReq = ajv.getSchema(`${providersSchema.$id}#/$defs/providersSaveRequest`)

assert.ok(validateError && validateRuntimes && validateTasks && validateProviders && validatePlugins)
assert.ok(validateCreateReq && validateSteerReq && validateProviderSaveReq)

// 1. Structured error envelope validation
const validError = {
  contract: 'cordisx.control-plane.error/v1',
  schemaVersion: 1,
  ok: false,
  error: {
    code: 'operation-conflict',
    message: 'Operation ID op-1 was already committed with different parameters.',
    retryable: false,
    operationId: 'op-1',
  },
}
assert.equal(validateError(validError), true)
assert.equal(
  validateError({ ...validError, error: { ...validError.error, code: 'unknown-code' } }),
  false,
)
assert.equal(
  validateError({ ...validError, error: { ...validError.error, operationId: 'bad id with spaces' } }),
  false,
)

// 2. Runtimes catalog (all 5 runtimes + SSH workspace target)
const validRuntimes = {
  contract: 'cordisx.control-plane.runtimes/v1',
  schemaVersion: 1,
  ok: true,
  runtimes: [
    {
      runtimeId: 'codex',
      label: 'Codex',
      state: 'ready',
      capabilities: {
        create: true,
        send: true,
        steer: true,
        interrupt: true,
        resume: true,
        events: true,
        sshWorkspace: true,
      },
    },
    {
      runtimeId: 'aiden',
      label: 'Aiden',
      state: 'ready',
      capabilities: {
        create: true,
        send: true,
        steer: false,
        interrupt: true,
        resume: true,
        events: true,
        sshWorkspace: false,
      },
    },
  ],
  targets: [
    {
      runtimeId: 'codex',
      runtimeLabel: 'Codex',
      providerId: 'ssh-devbox',
      serviceId: 'openai',
      serviceLabel: 'OpenAI',
      workspace: {
        kind: 'ssh',
        workspaceId: 'ssh-devbox',
        label: 'Devbox',
        host: 'devbox.internal',
        port: 22,
        user: 'dev',
        cwd: '/srv/repo',
      },
      model: {
        modelId: 'gpt-5',
        label: 'GPT-5',
        isDefault: true,
        supportsFastMode: true,
        supportsImageInput: true,
        reasoningEfforts: ['low', 'medium', 'high', 'xhigh'],
        defaultReasoningEffort: 'medium',
      },
    },
  ],
  sshWorkspaces: [
    {
      id: 'ssh-devbox',
      label: 'Devbox',
      host: 'devbox.internal',
      port: 22,
      user: 'dev',
      cwd: '/srv/repo',
      modelProvider: 'openai',
      state: 'ready',
    },
  ],
}
assert.equal(validateRuntimes(validRuntimes), true)
assert.equal(
  validateRuntimes({
    ...validRuntimes,
    targets: [{
      ...validRuntimes.targets[0],
      workspace: { kind: 'ssh', workspaceId: 'ssh-devbox', cwd: 'relative/path' },
    }],
  }),
  false,
)

// 3. Tasks requests, responses, and SSE event envelopes
assert.equal(
  validateCreateReq({
    operationId: 'create-01',
    runtimeId: 'agy',
    modelId: 'gemini-2.5-pro',
    cwd: '/workspace/app',
    prompt: 'Build feature',
    effort: 'high',
  }),
  true,
)
assert.equal(validateCreateReq({ runtimeId: 'codex', prompt: 'missing operationId' }), false)
assert.equal(
  validateSteerReq({
    operationId: 'steer-01',
    sessionId: 'thread-123',
    turnId: 'turn-456',
    message: 'Focus on error handling',
  }),
  true,
)

const sampleSummary = {
  taskId: 'openai::thread-123',
  runtimeId: 'codex',
  providerId: 'openai',
  sessionId: 'thread-123',
  modelId: 'gpt-5',
  cwd: '/workspace/app',
  workspace: { kind: 'local', cwd: '/workspace/app' },
  title: 'Control plane task',
  state: 'active',
  turnState: 'in-progress',
  activeTurnId: 'turn-456',
  reasoningEffort: 'high',
}

assert.equal(
  validateTasks({
    contract: 'cordisx.control-plane.task-create/v1',
    schemaVersion: 1,
    ok: true,
    operationId: 'create-01',
    repeated: true,
    status: 'created',
    task: sampleSummary,
    turnId: 'turn-456',
  }),
  true,
)

assert.equal(
  validateTasks({
    contract: 'cordisx.control-plane.task-steer/v1',
    schemaVersion: 1,
    ok: true,
    operationId: 'steer-01',
    status: 'accepted',
    taskId: 'openai::thread-123',
    runtimeId: 'codex',
    providerId: 'openai',
    sessionId: 'thread-123',
    turnId: 'turn-456',
  }),
  true,
)

assert.equal(
  validateTasks({
    contract: 'cordisx.control-plane.task-event/v1',
    schemaVersion: 1,
    eventId: 'evt-1',
    sequence: 1,
    observedAt: '2026-12-09T00:00:00.000Z',
    taskId: 'openai::thread-123',
    runtimeId: 'codex',
    providerId: 'openai',
    sessionId: 'thread-123',
    type: 'turn.completed',
    turnId: 'turn-456',
    outputText: 'Completed all checks.',
  }),
  true,
)

// 4. Providers list/save/verify (no leaked apiKey in list view)
const providerList = {
  contract: 'cordisx.control-plane.providers/v1',
  schemaVersion: 1,
  ok: true,
  revision: 'rev-abc123',
  services: [
    {
      id: 'my-openai',
      displayName: 'My OpenAI',
      baseUrl: 'https://api.example.com/v1',
      apiKeyEnv: 'CORDISX_MODEL_SERVICE_MY_OPENAI_API_KEY',
      protocols: ['openai-responses'],
      codexModels: ['gpt-5'],
      claudeModels: [],
      sharedModels: [],
      agyModels: [],
      dshModels: [],
      enabled: true,
      keyConfigured: true,
    },
  ],
  managedProviders: [
    {
      providerId: 'aiden',
      pluginId: 'aiden',
      title: 'Aiden',
      models: [{ id: 'gpt-6.1-sol', label: 'gpt-6.1-sol' }],
    },
  ],
}
assert.equal(validateProviders(providerList), true)
assert.equal(
  validateProviders({
    ...providerList,
    services: [{ ...providerList.services[0], apiKey: 'sk-leaked' }],
  }),
  false,
)
assert.equal(
  validateProviderSaveReq({
    operationId: 'save-01',
    expectedRevision: 'rev-abc123',
    services: [
      {
        id: 'my-openai',
        displayName: 'My OpenAI',
        baseUrl: 'https://api.example.com/v1',
        protocols: ['openai-responses'],
        codexModels: ['gpt-5'],
        claudeModels: [],
        enabled: true,
        apiKey: 'sk-write-only',
      },
    ],
  }),
  true,
)

// 5. Plugins list & enable/disable
assert.equal(
  validatePlugins({
    contract: 'cordisx.control-plane.plugins/v1',
    schemaVersion: 1,
    ok: true,
    profileId: 'default',
    revision: 4,
    activationRevision: 81,
    runtime: { kind: 'active', runtimeGeneration: 'gen-1', mode: 'service' },
    plugins: [
      {
        id: 'conversations',
        name: 'conversations',
        version: '0.1.1',
        digest: 'sha256:abc',
        enabled: true,
        status: 'unavailable-in-service-mode',
        canonicalSource: 'https://github.com/cordisx/plugin-conversations',
        dependencies: [],
        dependents: [],
      },
    ],
  }),
  true,
)
assert.equal(
  validatePlugins({
    contract: 'cordisx.control-plane.plugin-mutation/v1',
    schemaVersion: 1,
    ok: true,
    operationId: 'plug-1',
    status: 'applied',
    action: 'enable',
    pluginId: 'conversations',
    pendingActivation: false,
    revision: 4,
    activationRevision: 82,
  }),
  true,
)

console.log('Control plane v1 conformance passed')
