# Receipt for an accepted Platform turn input

An adapter may attach an `inputReceipt` to a successful `turns.submit` or steering `turns.control` result. The Host obtains the response to that particular authorized call and checks the target session and turn. It assigns a fresh opaque input identifier for each submission. The identifier carries no authority and is independent of transport request identifiers. A repeated submission is a distinct operation even when its text is identical. Interruption does not carry an input receipt.

The caller may record acceptance and submit another deliberate input. Acceptance alone establishes neither execution nor history readback. An adapter may provide an expected item identifier only when its runtime guarantees the association between the accepted submission and the projected user item. To confirm readback the caller must obtain content permission and observe that item in the same provider, session and turn. Matching text, a newly observed item and the end of a turn are insufficient for attribution.

If the response is lost or lacks a usable receipt, the caller retains the pending intent across reloads, offers reconciliation, and avoids automatic replay. Older Hosts and adapters may omit the extension entirely. Receipt identifiers cannot address a task or recover permissions after disposal. Logs may record status and bounded identifiers without input text or account configuration.

See the [type](../../../types/platform-input-receipt.v1.d.ts) and [wire schema](../../../schemas/platform-input-receipt.v1.schema.json).
