# Image submission attempt v1

This optional extension to [turn files and history activity v1](turn-files-and-history-v1.md)
lets a Host advertise that an adapter can carry user-selected PNG and JPEG
inputs to the selected runtime, even when model image support is unknown or
explicitly excluded. It uses the existing file envelope, size and content
validation, `expectedModelId`, session identity, authorization, and receipt
contracts. It adds no permission and does not authorize a new destination.

The Host may include `turn-input-images-attempt/v1` in the selected Platform
model descriptor's `features` only when the bound adapter can submit both
supported image formats as actual image input, preserving their complete bytes.
The feature describes the image submission path, not the model's or remote
service's ability to process images. An adapter that cannot carry both formats
must not advertise it. The Host retains any separately observed model support
metadata without treating that metadata as a refusal when this feature applies.

When this feature is present, a client may submit PNG and JPEG files with
`submitWithFiles` even if `turn-input-images/v1` is absent or
`turn-input-images-unsupported/v1` is present. The Host must not reject the
request solely because of a model capability declaration, or the absence of
one. It forwards the original image bytes through the bound runtime input;
filenames or text descriptions are not substitutes. This feature does not
guarantee that the runtime or remote service accepts or understands the image.
The Host reports their actual result without claiming delivery it cannot prove.

Invalid envelopes or image bytes, missing authority, an unavailable target,
and an adapter that cannot carry the submitted input retain their normal error
handling. A failure must not silently remove a file or be reported as a
successful image submission. Clients retain the user's draft and attachments
on failure and follow the existing [receipt contract](input-receipt-v1.md)
before offering a retry; they must not automatically resend an uncertain
operation. Diagnostics exclude message text, attachment bytes and credentials.

This is an additive negotiation. An older Host omits the feature and continues to
use the v1 rules, including `turn-input-images/v1`; a client must not infer
transport from the mere absence of either image declaration. An older client
can ignore the new feature and retain its existing behavior. The new feature
and `turn-input-images/v1` may coexist: only the latter carries its existing
model-support meaning. No new file schema or callable method is introduced.
