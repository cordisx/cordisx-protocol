# Platform runtime catalog v1

This additive model catalog identifies the runtime, model service, and model as
separate choices. A target contains explicit runtime and service IDs and labels,
plus the complete Host-issued Platform model descriptor. The model reference is
the routing identity; it need not equal the displayed service ID. Consumers must
never derive a runtime or service from an opaque Host, provider, or session ID.

`models.listRuntimeTargets()` requires `models.read` and returns only targets
the current Host can route within the caller's model scope. The Host filters the
model reference using the same authorization as `models.list`, rechecks current
configuration and runtime availability on each effect, and never includes
credentials. A catalog entry is not a grant to create a task, send a turn,
change runtime permissions, or transfer conversation history. Labels are display
data rather than authority. A target tuple and its model reference must be
unique; ambiguous results fail closed.

Older Hosts omit the method. Consumers must treat a missing method as
unavailable and must not infer runtime identity from provider names. This
contract does not create or migrate a session; any continuation and its history
disclosure retain their independently authorized, versioned semantics.

The wire document is constrained by
[`platform-runtime-catalog.v1.schema.json`](../../../schemas/platform-runtime-catalog.v1.schema.json).
Its callable and data types are exported as `platform-runtime-catalog/v1`.

A target may carry a `workspace` with `kind: "ssh"` and an absolute POSIX `cwd`. In that case the Host routes task creation and runtime tools to the paired machine. Submit that exact directory with the returned model reference, including when a local path happens to spell the same. The catalog discloses neither login material nor an interface for supplying arbitrary SSH commands. Session, tool and history permissions retain their existing owners. Treat an absent workspace as unspecified and use the Host's usual workspace selection.
