import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import Ajv from 'ajv/dist/2020.js'

const schema = JSON.parse(
  await readFile(new URL('../schemas/platform-draft-files.v1.schema.json', import.meta.url), 'utf8'),
)
const valid = new Ajv({ strict: true }).compile(schema)
const scope = { kind: 'session', session: { providerId: 'fixture', remoteSessionId: 'test-session' } }
const common = { contract: 'cordisx.platform-draft-files/v1', schemaVersion: 1 }
const file = { id: 'file-1', name: 'sample.png', mediaType: 'image/png', size: 1, sha256: 'a'.repeat(64) }
assert.ok(valid({ ...common, operation: 'put', scope, file, data: 'AA==' }))
assert.ok(valid({ ...common, operation: 'list', scope }))
assert.ok(valid({ ...common, operation: 'read', scope, id: file.id }))
assert.ok(
  valid({
    ...common,
    operation: 'move',
    from: scope,
    to: { kind: 'new', draftId: 'draft-1' },
    id: file.id,
    expectedSha256: file.sha256,
  }),
)
assert.ok(valid({ ...common, operation: 'remove', scope, id: file.id, expectedSha256: file.sha256 }))
assert.equal(valid({ ...common, operation: 'put', scope, file, data: 'AA==', owner: 'someone-else' }), false)
assert.equal(valid({ ...common, operation: 'put', scope, file: { ...file, name: '../secret' }, data: 'AA==' }), false)
assert.equal(valid({ ...common, operation: 'put', scope, file: { ...file, size: 131_073 }, data: 'AA==' }), false)
assert.equal(valid({ ...common, operation: 'put', scope, file, data: 'data:image/png;base64,AA==' }), false)
assert.equal(
  valid({
    ...common,
    operation: 'move',
    from: scope,
    to: { kind: 'path', path: '/tmp' },
    id: file.id,
    expectedSha256: file.sha256,
  }),
  false,
)
