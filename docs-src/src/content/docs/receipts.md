---
title: "Receipts: what they prove, and what they do not"
description: What a signed APS receipt proves, what it does not prove, and the cases a verifier must reject.
---

A receipt is a signed statement by its signer about an action. Receipts link to the authority, policy, action or evidence they depend on, so a verifier can walk from a receipt to its supporting records and stop at the boundary it cares about.

What a valid signature establishes: the signer's key signed these exact bytes, and they have not changed since. Whether the signer is a gateway you trust, and whether it was placed where it could see the action, is not in the signature. The relying party decides that from its own list of trusted signer keys and from how the deployment routes calls.

APS has more than one receipt family, each with its own fields and verifier:

- The draft-native `ReceiptV1`, with `profile` `aps-receipt-v1` and a `receipt_type` such as `aps:policy-decision:v1` or `aps:action-result:v1`. It has a closed set of fields and no top-level `scope_of_claim`. The [Quickstart](/docs/quickstart/) emits and verifies these.
- The accountability receipts identified by `claim_type`, such as `aps:action:v1`, described in the sections below. These carry `scope_of_claim`.
- The compatibility camelCase `ActionReceipt` returned by `recordWork`.

Send each artifact to the verifier for its own family.

Verified on a receipt means a verifier ran: fields such as `traceBeneficiary().verified` perform the Ed25519 check rather than restating intent.

:::caution[Read this before you build on receipts]
A receipt states its own evidentiary weight, and you must honor it. A `self_attested` receipt, where the agent signed without independent attestation, carries less weight than a `gateway_observed` or `runtime_attested` one. The `capture_mode` and `self_attested` fields are part of the claim, not metadata. A verifier must reject self-attested evidence presented as observed evidence. A receipt proves authority and integrity of the recorded action. It does not prove the action was wise, that logging coverage was complete, or that the world matched the claim.
:::

One boundary the broader ecosystem is still working through: the MCP Enterprise-Managed Authorization extension's open issue #13 records that a resource server cannot currently distinguish the human user from an agent acting on their behalf, confirmed by the draft's maintainer as of id-jag-04. APS specifies and tests a model for carrying that principal versus agent distinction as a verifiable receipt.

## Verify a receipt in the browser

[Verify a bundle in the browser](https://agent-passport.org/verify.html): drop a receipt or evidence bundle, get the per-axis claim-state report. Verification runs in the page, nothing is uploaded.

## What each accountability receipt type proves

These are the accountability receipts identified by `claim_type`. Each one is a signed declaration by its signer. It is not a causal proof of agent cognition, and it is not a proof that an off-protocol side effect actually happened. Each type carries a `scope_of_claim` with `asserts` and `does_not_assert` fields, supplied by the producer, so the stated boundary travels with the receipt.

**ActionReceipt** (`aps:action:v1`)
- Proves: the holder of the signing key declared that the agent issued this action under the cited delegation chain, and the signed body has not changed since signing. If that key belongs to a gateway the relying party trusts, and calls pass through that gateway, the receipt is that gateway's record of the action.
- Does not prove: that the signer is a gateway, that the side effect completed, that the agent understood the consequences, or that the business outcome was correct.

**AuthorityBoundaryReceipt** (`aps:authority_boundary:v1`)
- Proves: an authority check ran and returned this verdict against this scope at this time.
- Does not prove: that the scope itself was correctly configured, or that no other path around the boundary exists.

**CustodyReceipt** (`aps:custody:v1`)
- Proves: custody of the named artifact passed from one holder to another, signed by the releasing party.
- Does not prove: that the artifact contents are correct, or that the receiving party will handle it well.

**ContestabilityReceipt** (`aps:contestability:v1`)
- Proves: a contest was opened or resolved against a prior receipt, with the cited grounds.
- Does not prove: that the contest is meritorious, only that it was raised and recorded.

**APSBundle** (`aps:bundle:v1`)
- Proves: the holder of the signing key declared this Merkle root, receipt count and period for a set of receipts, and the bundle has not changed since signing.
- Does not prove: that any member receipt is valid. The bundle carries a Merkle root over the members' receipt IDs and not the receipts themselves, and `verifyAPSBundle` checks only the bundle's own hash and signature. Get each member and verify it separately.

**PaymentReceipt** (`aps:payment_receipt:v1`)
- Proves: a payment instruction was authorized on the named rail for this amount, currency, and recipient, under the cited delegation.
- Does not prove: that the goods or services were delivered, or that the recipient address was the intended one beyond what the matched intent declared.

## What a verifier must reject

A valid signature is not a valid claim. The cases below are receipts that are cryptographically sound yet must still be refused, because they are being used outside the envelope they were issued for.

- **Valid receipt, wrong claim.** A sound `aps:action:v1` receipt presented as proof of payment. The signature checks out. The receipt simply does not make that claim. Reject (`WRONG_CLAIM`).
- **Expired delegation.** A receipt issued after its delegation chain expired. The body verifies. The authority behind it had already lapsed. Reject (`DELEGATION_EXPIRED`).
- **Stale revocation.** A receipt whose delegation root was revoked. A verifier that does not consult current revocation state would wrongly accept it. Reject (`DELEGATION_REVOKED`).
- **Unverified external evidence.** A self-attested oracle read presented as gateway-observed evidence. `self_attested` evidence must not be promoted to observed evidence. Reject (`WRONG_CLAIM`).
- **Replayed receipt.** A previously accepted receipt submitted again. The verifier must reject a `receipt_id` it has already honored in the window. Reject (`REPLAYED`).
- **Policy evaluated but execution never happened.** A policy decision exists with no execution attestation. A permit is not a proof that the action ran. Reject (`POLICY_NOT_EXECUTED`).

A verifier runs the crypto layer first (claim type, `receipt_id` match, signature) and then the context layer (delegation state, budget, principal, policy version, replay window). A receipt that fails either layer is not authoritative.

For `aps:action:v1` the SDK's context layer is `verifyReceiptContext(receipt, ctx)`. It is pure and offline. Every context fact comes from the caller: the active delegation root and its expiry, the list of revoked roots, the budget and action cost, the expected principal, the active and evaluated policy versions, the receipt IDs already seen, the claim the receipt is presented as, whether execution was attested, the signer keys the caller trusts, and the action the caller is about to rely on. The function checks the receipt against those facts. It does not fetch revocation state, and a list of seen IDs held by one process does not stop two concurrent requests from both being accepted. Single use needs a consuming boundary that records each receipt ID atomically before it acts.

## Check the coverage, not only `valid`

`valid: true` means that no check that ran failed. It does not mean that every check ran. If you leave out the trusted signers, for example, the function cannot tell whether the signer is someone you trust, and it says so instead of rejecting the receipt.

Since 10.0.1, and in 9.0.8, 8.2.7, 7.2.3 and 6.0.3, the result has these fields:

| Field | Meaning |
| --- | --- |
| `valid` | No check that ran failed |
| `coverage` | `complete` when the receipt is valid and every check ran with a usable input, otherwise `partial` |
| `checked` | The checks that ran, including one that failed |
| `unresolved` | The checks that did not run, because an input was missing or unusable, or because an earlier check had failed |
| `reason` | Why the receipt was rejected. Absent when it is valid |

When a decision requires all context checks, require both `valid: true` and `coverage: 'complete'`. Verify that the supplied context is trustworthy and current before relying on the result. Code that reads only `valid` gets no new protection from the upgrade.

Two inputs are optional, and both are needed for complete coverage:

- `trusted_signers` lists the public keys you accept as receipt signers. A receipt signed by any other key is rejected with `UNTRUSTED_SIGNER`.
- `expected_action` is the action you are about to rely on. It is compared whole, and a receipt for a different action is rejected with `ACTION_MISMATCH`.

An input of the wrong type counts as missing. `budget_base_units` and `action_cost_base_units` are `bigint` values of zero or more, and the two policy versions are whole numbers of zero or more.

This program checks one receipt four times. It is `receipt-context.mjs` in `docs-src/examples/governed-action/`:

```js
import { createActionReceipt, generateKeyPair, verifyReceiptContext } from 'agent-passport-system'

const boundary = generateKeyPair()
const stranger = generateKeyPair()
const action = { kind: 'file.read', target: 'project-x/notes.md' }
const root = 'a'.repeat(64)

const receipt = createActionReceipt({
  agent_did: 'did:example:reader',
  delegation_chain_root: root,
  action,
  side_effect_classes: ['internal_only'],
  scope_of_claim: {
    asserts: 'The agent issued this action under the cited delegation chain.',
    does_not_assert: ['side effect completed'],
    capture_mode: 'gateway_observed',
    completeness: 'complete',
    self_attested: false,
  },
}, boundary.privateKey)

// Your own records, not values copied from the receipt.
const context = {
  now: new Date().toISOString(),
  presented_as_claim_type: 'aps:action:v1',
  expected_principal_did: 'did:example:reader',
  active_delegation_root: root,
  delegation_expires_at: '2099-01-01T00:00:00Z',
  revoked_delegation_roots: [],
  budget_base_units: 100n,
  action_cost_base_units: 5n,
  active_policy_version: 3,
  evaluated_policy_version: 3,
  seen_receipt_ids: [],
  execution_attested: true,
}

const show = (/** @type {string} */ label, /** @type {object} */ extra) => {
  const { valid, coverage, unresolved, reason } = verifyReceiptContext(receipt, { ...context, ...extra })
  console.log(label.padEnd(30), JSON.stringify({ valid, coverage, unresolved, reason }))
}

show('no signer, no action', {})
show('both supplied', { trusted_signers: [boundary.publicKey], expected_action: action })
show('another signer is trusted', { trusted_signers: [stranger.publicKey], expected_action: action })
show('another action is expected', { trusted_signers: [boundary.publicKey], expected_action: { ...action, target: 'payroll.csv' } })
```

```text
no signer, no action           {"valid":true,"coverage":"partial","unresolved":["signer","action"]}
both supplied                  {"valid":true,"coverage":"complete","unresolved":[]}
another signer is trusted      {"valid":false,"coverage":"partial","unresolved":["action"],"reason":"UNTRUSTED_SIGNER"}
another action is expected     {"valid":false,"coverage":"partial","unresolved":[],"reason":"ACTION_MISMATCH"}
```

Complete coverage has limits:

- The receipt carries only the root of the delegation chain, so verify the signed chain separately.
- The expiry check compares the receipt's own timestamp with the delegation's expiry. It does not read `now`, so it does not show that the delegation is still in force.
- The other results are only as good as the facts you supply.

`verifyOffline` runs the same checks when you pass it a `context`. It reports them as `contextCoverage`, which is `complete`, `partial` or `not_run`, and `unresolvedChecks`. Its verdict `accept` has the same limit as `valid`.
