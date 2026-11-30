# Agent Session creation policy v1

The Host may persist one policy for a plugin's future Agent Session creation.
The [policy v6 schema](../../../schemas/permission-policy.v6.schema.json)
represents this policy separately from policies for existing Session IDs.

The Host binds the policy to a profile, exact plugin identity and an unbound
`agents.create` declaration. Its fingerprint is SHA-256 over the UTF-8 JSON of
the normalized declaration after recursively sorting object keys in UTF-16 code
unit order; array order is retained. A changed declaration has a new key and
requires a new decision. `ask` is the default. Persistent allow and deny are
explicit user choices, not plugin defaults.

The Host verifies the current plugin identity, declaration, policy and unused
target when creating a Session. The policy grants no authority to resume, read,
modify or approve actions in a Session. Denial takes precedence over a one-time
creation request. Policy changes retire affected live authorization leases.
Clients may present settings, but the profile owner persists and checks the
decision and records its source.

## Security and compatibility

An unbound creation declaration does not authorize an existing Session. The
identity, declaration fingerprint and profile are part of the policy key;
changing any of them requires a new decision. A denial is enforced even when
a client presents a one-time request, and a stale client must not keep an
authorization lease after the owner changes its policy.

An older client may allocate a runtime-specific resource before it asks the
owner to bind the new Session. The owner must reject that binding if creation
is denied; this contract does not promise that the runtime allocated nothing.
Downgrading to an older Host that cannot read this policy does not provide its
enforcement and requires separate user review before relying on the downgrade.

Hosts that do not recognize this schema must not interpret it as a grant.
When an older client connects to a Host supporting this policy, the Host must
continue to enforce its current decision at the creation boundary. A Host may
store this record separately from older configuration formats to permit those
formats to remain readable during downgrade.
