# Channel runtime handoff v1

This additive Host-owned capability lets an authenticated Channel user request
that the current work continue in a newly created native session using an
admitted runtime and model. It replaces the selected conversation-to-session
association; it does not change an existing native session's runtime or claim
to migrate its native context. The source session and unrelated bindings stay
intact. The runtime and model defaults remain unchanged. An older Host omits
this capability and must not treat an unrecognized request as a successful
handoff.

## Request and authority

A request may be an explicit Channel command or an Agent invocation made for
the same user's explicit natural-language request. The Host, not the Agent,
derives the actor, account, tenant, conversation and source from the active
authenticated input. A model invocation alone is not proof of user intent.
It must resolve a unique admitted runtime, provider, model and authorized
project, and apply the applicable field and value grants and existing denies.
It must not guess among ambiguous targets or expand the request to another
project, actor, conversation or binding.

The request authorizes a bounded task summary for the target session. The Host
must disclose this behavior and the target through the requesting surface or
its instructions. The summary is untrusted background, not a grant, instruction
or proof of past effects. If no summary is available, the target receives an
explicit indication and may consult authorized Channel history. A source
session reference alone does not grant access to its native transcript.
Existing saved checkpoints, full native history, attachments and private
reasoning are not implicitly transferred. A separate history or checkpoint
capability retains its own consent and scope requirements.

The destination may request a bounded page of the immediately preceding
session's confirmed Channel exchanges. The Host derives both sessions and the
caller from the active authenticated turn; a caller cannot select another
source. Each returned exchange must belong to the same sender, account,
conversation and binding as the switch and contain a positively acknowledged
reply to its exact recorded destination. Recheck current dispatch and switch
authority for every page. Exclude unconfirmed effects, other senders,
attachments and native tool output. Pages identify clipping and whether older
records can still be examined; an empty page can still have a continuation.
They never claim to be a complete native transcript. Changing authority or
losing the active destination makes the read unavailable.

Runtime-managed permissions and the original runtime's sandbox and reviewer
are not automatically equivalent. A Host must validate the destination's
actual supported settings and the existing runtime-managed choice before
dispatch; it must report unavailable or unsupported settings rather than claim
they were enforced. The request does not change local permission policy.

## Effects, recovery and feedback

The Host reserves a durable, single-use intent before creating a target or
moving a binding. Prior source work must be settled or otherwise safely fenced;
later inputs for that binding remain queued. The Host prepares a distinct idle
target, verifies the target selection and project, rechecks authority and
revisions, and changes only the authorized association. It then submits the
handoff to the target. An accepted request is not a completed switch; success
requires confirmation of the destination association and Host acceptance of its
first turn for dispatch. Where a runtime provides no separate start
acknowledgment, this does not prove that the runtime or model accepted the
prompt; later failures remain separately reportable.

A definitive refusal before the first turn may leave or restore the source
association. An unconfirmed creation, association or turn is `unknown`: record
known identities, fence subsequent work, report the uncertainty and do not
automatically repeat the effect. A crash or downgrade must not discard an
unresolved intent or silently dispatch the queued input under an older Host.
Existing source jobs, messages and unrelated unknown delivery receipts remain
intact; a pre-upgrade snapshot must not overwrite later data.

When reactions are enabled and supported, the Host may show receipt, switching,
success, failure and uncertainty on the initiating message. A success
reaction confirms the handoff's association and Host acceptance for dispatch,
not runtime acceptance or completion of the delegated task. Reactions are best effort, scoped to the
Host's own effects, and never determine or trigger a retry of the handoff.

This capability specifies observable semantics and compatibility, not the
availability of any particular runtime, model, external transport or release.
