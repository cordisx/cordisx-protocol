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
