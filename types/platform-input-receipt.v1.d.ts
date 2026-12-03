/** Evidence from the response to one authorized turn input. Never grants replay or read access. */
export interface PlatformInputReceiptV1 {
  readonly contract: 'cordisx.platform-input-receipt/v1'
  readonly schemaVersion: 1
  readonly inputId: string
  readonly session: { readonly providerId: string; readonly remoteSessionId: string }
  readonly turnId: string
  readonly action: 'submit' | 'steer'
  readonly status: 'accepted'
  /** Present only when the adapter can bind this specific submission to a projected user item. */
  readonly expectedItemId?: string
}
