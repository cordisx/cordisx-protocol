# Turn files and history activity v1

## Submit selected files

Use `ctx.platform.turns.submitWithFiles` when the method exists and the selected model advertises `turn-input-files/v1`. Pass the complete session reference, a message string and a [versioned file envelope](../../../types/platform-turn-files.v1.d.ts). Set `expectedModelId` to the model the user selected. A message may be empty when it accompanies a file. The Host applies the existing exact `turns.submit` grant and checks the active session, current model and runtime support before dispatch. An adapter that cannot carry every item rejects the request. Older Hosts and text-only adapters can continue handling ordinary messages.

The envelope contains one or two files selected by the user. Each file contains 1–131,072 decoded bytes, with at most 196,608 decoded bytes across a submission. Encode these bytes as canonical, padded base64. Use a display name of 1–128 Unicode code points with visible content. Names exclude control characters, both path separators and the special names `.` and `..`. Recipients process the supplied bytes directly. Names never designate a file to open. The contract has no parameter for a path, URL or remote fetch.

For `text/plain`, provide valid UTF-8 without NUL. A Codex adapter may represent the contents as a native text input with a quoted file name. For `image/png` and `image/jpeg`, the selected model must also advertise `turn-input-images/v1`. The Host verifies the declared signature and submits the supplied data through the runtime’s image input. Runtime decoding may still fail. Neither the API nor a history entry promises a downloadable file.

The optional [image submission attempt v1](image-submission-attempt-v1.md)
extension defines an additional, separately advertised way to submit images.
It does not change the meaning of `turn-input-images/v1` or the behavior of
Hosts and clients that do not implement that extension.

A model descriptor may advertise `turn-input-images-unsupported/v1` when the runtime explicitly excludes images for that exact provider and model, while older descriptors can omit both image features. Missing, conflicting, ambiguous, or unavailable evidence leaves image support unconfirmed. Hosts retain the selected model and provider identity through dispatch.

### Retries and diagnostics

Before sending a turn, the Host may attach `error.fileInput` to a failed result, with `kind` set to `image`, `dispatch` set to `not-dispatched`, and `reason` set to `unsupported` for a verified exclusion or `capability-unconfirmed` when support cannot be established. A Host that may already have sent the turn must omit this diagnostic, and an older Host may omit it on any failure, so its absence supplies no delivery evidence. The diagnostic contains no attachment name, bytes, URL, or path.

- Read the [receipt contract](input-receipt-v1.md) before offering a retry.
- Keep the user’s selection on failure. If dispatch or acceptance is uncertain, reconcile with the runtime and require a deliberate action before sending again.
- Record bounded identifiers and status for diagnostics. Keep attachment bytes, names, message text and credentials out of logs.

## Read history activity

A task content item may include an [activity record](../../../types/platform-history-activity.v1.d.ts). The outer item retains its original kind for older clients. Clients can use the optional record to render tool state, a runtime-reported context compaction, or a failed turn. An unknown state means the runtime did not supply a more precise observation. A compaction marker alone supplies no completion status or summary. An observed command may include its integer exit code. Display names contain only bounded identifiers. The record omits raw arguments, tool results, credentials and internal reasoning.

A user message containing inline or local image inputs may include `attachmentSummary.images`, a positive integer count. The summary omits paths, URLs and file bytes. Older sessions can omit both extensions. Read access remains bound to the complete provider and session reference. Derive a runtime handoff only from a successful continuation linked to both sessions.

The [file schema](../../../schemas/platform-turn-files.v1.schema.json) and [activity schema](../../../schemas/platform-history-activity.v1.schema.json) specify the wire shapes. Hosts additionally validate byte lengths, canonical encoding, signatures, UTF-8 and runtime capabilities.
