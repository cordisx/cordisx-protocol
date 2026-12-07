# Draft files v1 (candidate)

This contract is a candidate. A Host that does not expose `ctx.platform.draftFiles` has no public binary draft store. Callers must preserve in-memory files and handle navigation or refresh accordingly.

The Host derives the profile and plugin owner from the active plugin lifecycle, as for owner documents. This owner-scoped store does not grant access to session content or a runtime. Callers select only a new-draft or exact session scope. A file is identified by a caller-generated ID, its metadata and SHA-256; callers cannot supply a filesystem path, owner identity or destination outside their owner scope. The Host stores raw bytes separately from JSON documents and does not record them in diagnostics. The transport may encode bytes transiently for a bounded request.

`put`, `read`, `list`, `move` and `remove` operate on the stated scope. A caller must retain its in-memory copy when an operation is unavailable, conflicted or unknown. An unknown mutation is not proof of success or failure, and storage presence is never a message-delivery receipt. A file is discarded only on explicit user removal or after an exact completed send has been reconciled. An accepted send or an ambiguous result is insufficient.

The owner store can return a bounded storage-full result without changing files. Owners must avoid overwriting a later draft or another batch with the same filename. A previous session's attachments are not implicitly included in cross-runtime history; newly selected attachments require the destination runtime's public submission capability.
