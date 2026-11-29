# Channel task settings v2

`channel-task-settings/v2` extends [v1](task-settings-v1.md) with runtime
selection, fast mode, and local project identity. The serialized shape is
`channel-task-config.v2.schema.json`; v1 remains unchanged. Runtime identifiers
are `codex`, `claude-code`, `agy`, and `dsh`. A Host may provide a
less-specific global runtime default. Explicit Channel runtime defaults take
precedence; new bindings without a matching Channel runtime default inherit the
Host default, or use `codex` if neither is specified. Existing native sessions
retain their original runtime. Older Hosts may ignore a Host-specific global
default.

The optional profile-level `externalRuntimePermissions: "runtime-managed"`
records a local profile configuration choice to use an external runtime's own
permissions. An absent value does not grant that choice. The Host must expose
changes through its local profile-management surface, not a session-scoped
task-setting request. A process with that local authority, including a runtime
under the same system account, may also be able to change the choice. Stronger
isolation requires a separate system security boundary. This choice does not
claim equivalence to the Codex sandbox or reviewer; the Host must explain the
difference and recheck the choice before dispatching each external turn.

A more-specific runtime change clears inherited provider, model, effort, fast,
and project values before applying that scope's explicit settings. Equal-rank
conflicts are unavailable. A catalog and any selected provider/model are
runtime-specific and must be admitted before use. Saving a default is not proof
of runtime availability, authentication, or model support.

Runtime is an independently authorized field. An allow rule must explicitly
include `runtime` in `fields` to grant a runtime change; a legacy broad allow
does not grant it. Explicit denials still apply. Runtime restrictions intersect
with other actor, scope and value restrictions, and deny wins. Approval applies
only to the exact requested target and fields, with authority and the selection
rechecked before effect. Credentials and native process details are not part of
this configuration or a renderer projection.

Changing the runtime of an existing native session requires a new binding; a
Host must not pretend that another runtime has resumed the same native session.
Changes to provider and model are permitted only where the runtime can apply and
read back the selection. Unknown outcomes are not repeated automatically.

The Host-owned Manager v12 forms continue to use their existing opaque mount,
ownership, authorization and disposal semantics. A Host supporting v2 may
offer the runtime selector inside those forms; plugins do not receive raw
configuration through the form result. A v1 consumer must not parse a v2
document as v1 or silently discard runtime or permission constraints. It must
report the unsupported configuration or use an explicitly compatible v1 view.
Downgrading is safe only when no v2-only setting or restriction would be lost.
