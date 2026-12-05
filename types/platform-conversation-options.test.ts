import type { PlatformCreationSettingsV1 } from './platform-creation-settings.v1.js'
import type { PlatformInputReceiptV1 } from './platform-input-receipt.v1.js'
import type { PlatformModelChangeV1 } from './platform-model-change.v1.js'
const session = { providerId: 'p', remoteSessionId: 's' }
const change = {
  action: 'configure-model-v1',
  session,
  modelId: 'm',
  expectedModelId: 'prior',
} satisfies PlatformModelChangeV1
const settings = {
  contract: 'cordisx.platform-creation-settings/v1',
  schemaVersion: 1,
  reviewMcp: true,
} satisfies PlatformCreationSettingsV1
const receipt = {
  contract: 'cordisx.platform-input-receipt/v1',
  schemaVersion: 1,
  session,
  action: 'steer',
  status: 'accepted',
  inputId: 'i',
  turnId: 't',
} satisfies PlatformInputReceiptV1
void [change, settings, receipt]
import type { AnswerQuestionV1, PendingQuestionV1 } from './platform-question.v1.js'
const pending = {
  contract: 'cordisx.platform-question/v1',
  schemaVersion: 1,
  requestKey: 'r',
  turnId: 't',
  blocking: false,
  questions: [{ id: 'q', prompt: 'Pick', choices: ['a'], mode: 'custom-choice' }],
} satisfies PendingQuestionV1
const reply = {
  action: 'answer-question-v1',
  session,
  requestKey: 'r',
  turnId: 't',
  answers: [{ questionId: 'q', skip: true }],
} satisfies AnswerQuestionV1
void [pending, reply]

import type { PlatformCreationSettingsV2, PlatformFastModeChangeV1 } from './platform-fast-mode.v1.js'
const fastSettings = {
  contract: 'cordisx.platform-creation-settings/v2',
  schemaVersion: 2,
  fastMode: true,
} satisfies PlatformCreationSettingsV2
const ordinary = {
  action: 'configure-fast-mode-v1',
  session,
  expectedModelId: 'same',
  fastMode: false,
} satisfies PlatformFastModeChangeV1
void [fastSettings, ordinary]
