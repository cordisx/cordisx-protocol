/** An additive, non-interactive read using the existing task-content authorization. */
export interface PlatformBackgroundTaskReadV1<SessionRef, Projection, Diagnostic> {
  readIfAuthorized(input: { readonly session: SessionRef }): Promise<
    { readonly ok: true; readonly value: Projection } | { readonly ok: false; readonly error: Diagnostic }
  >
}
