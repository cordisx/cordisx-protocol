# Desktop Delegated Send v1 Integration Proposal

This draft requests review by the desktop caller and CordisX Host owners. Both owners must adopt it before a client can offer it. The existing CordisX MCP route has a different confirmation contract.

## Ownership and Discovery

The Codex Desktop tool provider owns the user's decision for `codex_app.send_message_to_thread` and its tool invocation. The CordisX Host owns session routing, provider binding, credential leases, and native dispatch. Neither a plugin nor an agent can issue an approval. Each owner must explicitly negotiate `cordisx.desktop-delegated-send/v1` over a mutually authenticated, generation-bound connection. If either side lacks support, the caller reports an integration gap before dispatch. This proposal defines no public HTTP endpoint or model-callable grant issuer.

The public tool surface exposes a target thread, a prompt, and optional host, model, and thinking choices. The Codex App Server exposes turn lineage and client message identifiers. Those fields correlate operations, but they do not attest to a user's decision for a particular managed destination. Integration requires caller adoption even if the tool signature seen by an agent remains unchanged. [Codex App Server](https://developers.openai.com/codex/app-server/)

The open-source terminal client implements a tool with this name in the `codex_tui` namespace. Codex core also recognizes `codex_app` output when reconstructing the sender's context. Neither surface exposes a Desktop decision record bound to an exact CordisX destination. The Desktop tool owner must connect its trusted decision path and test the resulting invocation in Desktop. [Terminal tool implementation](https://github.com/openai/codex/blob/a4f5ee362b77f5d11d0ddd4a82d408f2d8fe08dc/codex-rs/tui/src/dynamic_tools.rs#L714-L764) · [Sender context reconstruction](https://github.com/openai/codex/blob/a4f5ee362b77f5d11d0ddd4a82d408f2d8fe08dc/codex-rs/core/src/agent/control/sender_context.rs#L28-L48)

## One Authorized Operation

1. The desktop captures an explicit human decision covering the exact input and destination through a trusted user-action surface. It records the operation ID along with the authenticated source session, source turn, and tool call. A decision already captured for that exact operation can be consumed without prompting again. Free text, an agent's assertion of consent, and default tool approval do not create a decision record.
2. The Host resolves the target Host, profile, complete provider/session identity, model, execution mode, and current provider binding. Both owners bind the same immutable operation to these facts, the source and target generations, an expiry, and a digest of the exact submitted bytes and options. The decision broker binds each field separately and sends an opaque, single-use reference on the authenticated owner channel. The public tool retains its ordinary message input. Keep decision references and credentials out of model-visible arguments, and keep the input and all secrets out of diagnostics.
3. The Host revalidates the binding and claims the operation before dispatch. An exact duplicate returns the recorded result. A mismatch or changed provider fails before dispatch. A prior grant for a different request cannot be reused. The provider lease stays in the Host. Active-target steering is a distinct operation and cannot be substituted for a new turn.
4. Return a receipt containing the operation ID, exact destination, and disposition. Distinguish among rejection before dispatch, accepted with a native turn ID, correlated history readback, and unknown outcome. An interrupted reply or crash after dispatch requires reconciliation by operation ID. An unresolved operation remains pending across reconnects, without automatic resubmission. Cancellation before dispatch invalidates the receipt. Cancellation after dispatch is subject to the runtime's normal turn controls.

## Proposed v1 request and receipt

Version 1 covers a new turn on an idle target. The caller and Host agree on the exact source host, profile, session, turn and invoked tool call, the target host, profile, provider and session, the effective model and reasoning setting, the provider-binding revision, and a unique operation ID. The trusted issuer records these fields plus the decision, its audience, expiration and owner generations. Compare identifiers as opaque strings and reject unsupported options before preparing credentials. The implementation may convey the commitment in one trusted process or through an authenticated owner transport. A public tool argument cannot select the issuer or trust root.

For an ordinary text send, `contentSha256` is lowercase SHA-256 over the exact UTF-8 message bytes. Encode Unicode scalar values without normalization or newline conversion. Reject ill-formed input. Bind the byte count separately. The fixture string `"A\n中"` represents bytes `41 0a e4 b8 ad`, length 5 and digest `5a45f7a351903c9f3752f85a42f30f072269fa3f48ef1b58adf253e9d3423c28`. The digest supports comparison. Only the trusted decision record supplies authority.

The owner returns one of these dispositions for the same operation and destination.

| Disposition | Caller behavior |
| --- | --- |
| `not-dispatched` | Show the reason, distinguishing unsupported integration, missing decision association, real human decline and stale provider binding. |
| `accepted` | Retain the native turn ID and operation ID. Wait for correlated history if needed. |
| `observed` | Report the correlated turn and user-item IDs. Text equality alone cannot identify the operation. |
| `unknown` | Keep the operation pending. Query its status or read the exact target. Never issue a new send on a timeout. |

## Acceptance and Existing Route

Exercise a user-authorized send from the actual desktop tool to a dedicated managed-provider chat. Read the authoritative target once the native turn begins, and verify that the exact input appears once and no other chat changes. Repeat the same operation ID, change the target or provider before dispatch, and disconnect after dispatch. Verify one human decision for the successful operation, stable duplicate results, and no replay of an uncertain outcome. A model-response fixture or simulated desktop confirmation alone does not verify the desktop integration.

In the CordisX Host candidate, an explicitly reviewed `cordisx_models.send_message` or `session_send` invocation can reuse its own native, per-call MCP confirmation. That route requires compatible service and desktop components and a uniquely associated user decision. It cannot import an unrelated conversation's consent or settle an outstanding external-tool send. [Host integration guide](https://github.com/cordisx/cordisx/blob/main/.agents/docs/shared-model-services.md)
