# Certified plugin policy v8

Status: proposed additive successor to the v7 authorization plan and decision.
It does not change the meaning or validation rules of v1–v7 documents.

## Policy

A Host that implements this policy authorizes a currently Certified plugin's
declared, supported capabilities without an interactive permission decision.
This is a Host trust policy, not a claim that a Marketplace review independently
authorized every operation. Official publisher status alone does not activate
this policy.

Before applying the policy, the Host must validate the certification against
the exact active plugin source, id, version, artifact digest, trusted feed,
expiry and revocation state. The Host, not the plugin or a mutable renderer
claim, owns this evidence. The policy covers only the plugin's valid declared
capabilities and scopes, including supported exact-request declarations. It
does not grant undeclared operations, bypass an explicit persistent user deny,
change a provider's own access controls, or make an unavailable capability
available.

An implicitly allowed declaration uses `authorizationMode: certified-policy`,
contains an opaque reference to the exact active certified artifact, has
`policy: ask` and requires no user decision. The reference binds the artifact,
certification fingerprint, revision and expiry without disclosing a private
issuer's evidence. It is not itself proof of certification: the Host must
resolve it against its current trusted authority. Its `certifiedImplicitApproval` catalog field keeps its v7
meaning: whether the narrow issuer-certified approval path applies. The Host
may finish an entirely automatic plan with an empty `host-no-decision`
decision. The Host must not manufacture an `explicit-user` decision or save an
implicit grant as a durable user allow.

The Host checks the certification and current policy before dispatch and must
invalidate the derived grant when the artifact, identity, generation,
certification, trusted source, expiry, or relevant user policy changes. It
records the Host policy as the authorization origin, with the exact evidence,
without exposing private credentials. A persistent deny remains authoritative.

## Compatibility and security

The v8 plan introduces a separate Host-policy mode; it does not widen the
issuer's existing `certified-implicit` eligibility ceiling or redefine old
plans. Older Hosts must reject v8 rather than silently treating it as v7. If
the current Host cannot authenticate the certification, or cannot fence a
particular dispatch against revocation, it must not claim automatic access.
Existing v7 policies and explicit denials remain readable and unchanged.

This policy deliberately places broad trust in an exact Certified artifact.
Compromise of an authorized artifact or its certification authority can grant
every capability that artifact declares. Exact artifact verification, Host-owned
trust input, revocation checks, bounded declarations and audit are therefore
required; a display badge, package name, or self-declared identity is not
evidence. The Host still enforces the provider, operating-system and user-account
boundaries independently of plugin permission prompts.
