# Background task read v1

This optional Platform extension adds `tasks.readIfAuthorized({ session })`.
It follows the same complete Platform session reference, projection, diagnostics,
identity, scope, generation, and provider routing rules as `tasks.read`. It does
not introduce a new capability or expand a plugin's declared authority.

The Host evaluates the existing `tasks.content.read` policy for each exact
request. It may return content only when a matching persistent grant or an
existing Host-managed development grant authorizes that request. It must not
open an authorization prompt, consume an activation or one-time grant, or
create or modify a policy decision. If no applicable authority exists, it returns
`permission-denied`; undeclared authority returns `permission-undeclared`. These
outcomes do not distinguish between a user-denied request and a pending
persistent decision.

Unavailable providers, invalid sessions, and other read failures use the
existing Platform diagnostics. The Host enforces the existing scope and owner
checks before releasing content, and a grant for one exact session does not
authorize another. Policy changes and generation replacement remain subject to
the existing Platform authorization and lifecycle rules on each call.

Consumers must feature-detect this optional method, as an older Host omits it.
Consumers must not fall back to a prompting `tasks.read` loop in place of a
background read; they may request an interactive read for a direct user action
and explain when automatic updates require a persistent grant. This extension
defines no event stream, refresh interval, new wire document, or authorization
bypass.
