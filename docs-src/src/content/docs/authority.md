---
title: Authority and revocation
description: The AuthorityDelegationV1 wire record, its seven facets and how a child narrows them, chain verification and its four results, cumulative spend, and AuthorityRevocationV1.
---

This page describes `AuthorityDelegationV1` as specified in `draft-pidlisnyi-aps-06` section 4 and as implemented by `agent-passport-system` 10.0.0 and the Python SDK 5.0.1. Every function named here is a root export of the npm package. None is in `agent-passport-system/core`.

Where the draft and the released packages can differ, the page keeps three things apart. Specification is what the draft requires. Implementation status is what the released packages do. Verification evidence is the program, version or source reading that shows it, and who ran it.

## The wire record

| Member | Rule |
| --- | --- |
| `record_type` | `"aps:authority-delegation:v1"` |
| `version` | `"1.0"`. A record that names the v1 type with another version is `unsupported` and is not judged by the v1 schema |
| `delegation_id` | `"sha256:"` and 64 lowercase hex characters, the content address of the record without `delegation_id` and `signature`. See [Signed bytes](/docs/signed-bytes/) |
| `parent_delegation_id` | `null` only for a root that the verifier's trust policy accepts. Otherwise the parent's `delegation_id` |
| `issuer` | Identifier of the party that signs. For a child, the parent's `subject` |
| `subject` | Identifier of the party that receives the authority |
| `verification_method` | Which of the issuer's keys signed. The verifier resolves it for `issuer` at `issued_at` |
| `issued_at` | Exact UTC milliseconds, `YYYY-MM-DDTHH:MM:SS.sssZ`, seconds 00 to 59. The value 60 is rejected |
| `nonce` | 16 random bytes as 32 lowercase hex characters |
| `authority` | Exactly the seven facets below. A missing facet is invalid |
| `signature` | Raw Ed25519 signature as 128 lowercase hex characters |

The schema is closed: a member not in this table makes the record invalid. The [Quickstart](/docs/quickstart/) prints a complete signed record.

## The seven facets

A child is no wider than its parent only when every comparison below holds. A facet whose profile differs between parent and child is `unsupported`, never narrower.

| Facet | Shape | A child must |
| --- | --- | --- |
| `scope` | `{ "profile": "aps-hierarchical-v1", "grants": [...] }` | Have every grant covered by a parent grant. Grants are ASCII colon separated segments. `*` covers everything, and a wildcard is otherwise allowed only as a terminal `:*`. An exact grant covers itself. `p:*` covers `p` and every grant starting `p:`. Arrays are sorted by UTF-8 bytes, unique and irredundant |
| `spend` | `{ "mode": "unbounded" }` or `{ "mode": "bounded", "unit", "per_action", "cumulative" }` | Under a bounded parent, use the same unit and no greater limits. Amounts are unsigned decimal strings, and `per_action` is never above `cumulative`. A bounded child under an unbounded parent is narrower. An unbounded child under a bounded parent is invalid. There is no unit conversion |
| `depth` | `{ "remaining": 0..255 }` | Have `remaining` at most the parent's minus one. A parent with 0 cannot issue a child |
| `time` | `{ "not_before", "not_after" }`, a half open interval | Lie inside the parent interval, start no earlier than its own `issued_at`, and be issued while the parent is valid |
| `reputation` | `{ "profile": "aps-score-0-100-v1", "ceiling": 0..100 }` | Have a ceiling no higher than the parent's |
| `values` | `{ "profile": "aps-values-identifiers-v1", "required": [...] }` | Contain every identifier the parent requires, and may add more. This preserves requirements. It does not show the subject complies with them |
| `reversibility` | `{ "profile": "aps-tci-v1", "ceiling": "tentative" \| "compensable" \| "irreversible" }` | Keep a ceiling no wider, in the order tentative, compensable, irreversible |

The bare legacy scope rule is different: in the compatibility `Delegation` format, a grant `p` covers `p:x`. In this profile `scopeGrantCovers('p', 'p:x')` is `false` and `scopeGrantCovers('p:*', 'p:x')` is `true`.

## Issuing

- `issueAuthorityDelegation(body, privateKey)` signs a root. It refuses a body whose `parent_delegation_id` is not `null`, or that already carries `delegation_id` or `signature`.
- `issueSubAuthorityDelegation(parent, body, privateKey, { now, resolveVerificationKey, resolveRevocation })` signs a child. Before signing it checks the parent's shape and content address, resolves the parent issuer's key and verifies its signature, checks the parent is valid at `now` and that its revocation status is exactly `active`, then checks parent link, issuer continuity, issuance time and all seven facet comparisons. It throws on the first failure, with the failure code in the message.

Python 5.0.1 has the same two functions in `agent_passport.v2.authority_delegation` as `issue_authority_delegation` and `issue_sub_authority_delegation`. Its issuer fills in a missing `nonce` with 16 random bytes, where the TypeScript issuer requires one.

## Verifying a chain

`verifyAuthorityDelegationChain(chain, { now, resolveVerificationKey, trustRoot, resolveRevocation })` takes a root to leaf array and never throws. `verifyAuthorityDelegation(record, options)` is the same check on a chain of one.

- `now` is the verification time, in the same exact millisecond form. The verifier reads no clock of its own.
- `resolveVerificationKey(issuer, verificationMethod, issuedAt)` returns the 64 hex character Ed25519 key, or `{ outcome }` with one of `not_found`, `ambiguous`, `malformed`, `unreachable` or `unsupported_scheme`. It is called with the record's own `issued_at`, so it can select the key that was valid when the record was signed.
- `trustRoot(root)` returns `true` to accept the root. A valid self-issued root is not trusted automatically.
- `resolveRevocation(delegation)` returns `active`, `revoked` or `unknown`.

The checks run phase by phase over the whole chain, in this order: closed schema and canonical values, `delegation_id`, key resolution and signature, duplicate identifiers, root trust, parent links, issuer to subject continuity, child issuance time, the seven facet comparisons, current validity, and revocation of every member. The first phase in which any member fails decides the result, at the lowest failing index.

| Result | When | Example codes in 10.0.0 |
| --- | --- | --- |
| `valid` | Every check passed | none |
| `invalid` | A cryptographic, structural, attenuation, time or revocation failure, or a root the trust policy rejects | `SIGNATURE_INVALID`, `ID_MISMATCH`, `ROOT_UNTRUSTED`, `SCOPE_WIDENING`, `EXPIRED`, `NOT_YET_VALID`, `REVOKED` |
| `indeterminate` | A fact could not be established: unknown revocation status, a key that could not be resolved, or a trust policy that could not decide | `REVOCATION_UNKNOWN`, `KEY_NOT_FOUND`, `KEY_UNREACHABLE`, `KEY_AMBIGUOUS`, `ROOT_UNTRUSTED` |
| `unsupported` | A version, record type or facet profile this verifier does not implement, or a key scheme it cannot use | `UNSUPPORTED_VERSION`, `UNSUPPORTED_PROFILE`, `KEY_SCHEME_UNSUPPORTED` |

A caller must not treat `indeterminate` or `unsupported` as `valid`. The draft defines the four results. For key resolution it also names five failure outcomes, `KEY_NOT_FOUND`, `KEY_AMBIGUOUS`, `KEY_MATERIAL_MALFORMED`, `KEY_UNREACHABLE` and `KEY_SCHEME_UNSUPPORTED` (section 3.5), and the SDK uses those names. The other codes in the table are this SDK's own. `ROOT_UNTRUSTED` appears twice because a policy that returns `false` gives `invalid`, while a policy that is missing, throws or returns a non-boolean gives `indeterminate`.

A `valid` chain is admissible authority at `now`. The verifier does not check that the chain covers a particular action, and it reserves no spend. The [Quickstart](/docs/quickstart/) shows the boundary steps that do.

### Rules fixed in draft -05

Draft -05 fixed results that -04 left open, and -06 changes none of them. The table above is what 10.0.0 returns. These inputs were run against 10.0.0 to see whether it gives the draft's result:

| Rule | Draft | 10.0.0 |
| --- | --- | --- |
| A scope grant is `*`, or non-empty ASCII segments without `:` or `*` joined by `:`, optionally ending in `:*`. `a::b`, `a:` and `:a` are invalid | Section 4.2 | The issuer refuses each one, and the verifier reports a signed record carrying one `invalid` with `NONCANONICAL_VALUE` |
| Agent and issuer identifiers compare by their UTF-8 bytes, so `did:example:AGENT` is not `did:example:agent` | Section 4.3 | `invalid` with `CHAIN_CONTINUITY` at the child |
| `values.required` is sorted by UTF-16 code units, so U+1F600 sorts before U+FF5E | Section 4.2 | That order is `valid`. The UTF-8 byte order is `invalid` with `NONCANONICAL_VALUE` |
| A child's `issued_at` is compared with the parent's validity window only, and a revoked parent is reported in the revocation phase | Section 4.2 | A child signed after its parent was revoked gives `REVOKED` at the parent, or `REVOCATION_UNKNOWN` and `indeterminate` when the parent's status is unknown. A child signed before the parent's window opens gives `ISSUED_AT_OUTSIDE_PARENT` |

Three other rules of draft -05 were not run for this page. A record with a repeated member name is invalid before its version is recognized (section 4.1), which needs a parser test on raw bytes, while this verifier takes parsed objects. A key that the signer's identifier is established not to authorize makes the chain invalid (section 3.5), and the resolver outcomes listed above include none for that case. A verifier that stops at a chain-length limit reports `indeterminate` naming the limit, never `invalid` (section 4.3).

The program is `draft-rules.mjs` in `docs-src/examples/governed-action/`, and its output is `expected-draft-rules.txt`. It signs the records the issuer refuses directly, with `computeAuthorityDelegationId` and `signAuthorityDelegation`, so that the verifier sees them. The run is the author's own.

### Example

This program issues a root with depth 1, narrows it for a sub-agent, has the issuer refuse a wider child, verifies the chain, then revokes the root. It is `chain.mjs` in `docs-src/examples/governed-action/`, run with Node.js against 10.0.0:

```js
// Copyright (c) 2026 Tymofii Pidlisnyi
// SPDX-License-Identifier: Apache-2.0
// A two-link AuthorityDelegationV1 chain: issue, narrow, refuse widening, revoke the root.

import { createHash } from 'node:crypto'
import {
  publicKeyFromPrivate, issueAuthorityDelegation, issueSubAuthorityDelegation,
  verifyAuthorityDelegationChain, InMemoryAuthorityRevocationStore,
  createAuthorityRevocationResolver, issueAuthorityRevocation, recordAuthorityRevocation,
} from 'agent-passport-system'

const key = (/** @type {string} */ label) => {
  const privateKey = createHash('sha256').update(`aps-docs-chain-seed:${label}`).digest('hex')
  return { privateKey, publicKey: publicKeyFromPrivate(privateKey) }
}
const keys = { 'did:example:principal': key('principal'), 'did:example:agent': key('agent') }
/** @param {string} issuer @param {string} vm */
const resolveKey = (issuer, vm) =>
  vm === `${issuer}#key-1` && issuer in keys ? keys[/** @type {keyof typeof keys} */ (issuer)].publicKey : { outcome: /** @type {const} */ ('not_found') }

/** @param {string} issuer @param {string} subject @param {string | null} parent @param {string[]} grants @param {number} depth @param {string} nonce */
const body = (issuer, subject, parent, grants, depth, nonce) => ({
  record_type: /** @type {const} */ ('aps:authority-delegation:v1'), version: /** @type {const} */ ('1.0'),
  parent_delegation_id: parent, issuer, subject, verification_method: `${issuer}#key-1`,
  issued_at: '2026-10-28T09:00:00.000Z', nonce,
  authority: {
    scope: { profile: /** @type {const} */ ('aps-hierarchical-v1'), grants },
    spend: { mode: /** @type {const} */ ('unbounded') },
    depth: { remaining: depth },
    time: { not_before: '2026-10-28T09:00:00.000Z', not_after: '2026-10-28T17:00:00.000Z' },
    reputation: { profile: /** @type {const} */ ('aps-score-0-100-v1'), ceiling: 100 },
    values: { profile: /** @type {const} */ ('aps-values-identifiers-v1'), required: [] },
    reversibility: { profile: /** @type {const} */ ('aps-tci-v1'), ceiling: /** @type {const} */ ('compensable') },
  },
})

const root = issueAuthorityDelegation(
  body('did:example:principal', 'did:example:agent', null, ['notes:*'], 1, '00000000000000000000000000000010'),
  keys['did:example:principal'].privateKey)

const store = new InMemoryAuthorityRevocationStore()
store.track(root.delegation_id)
const resolveRevocation = createAuthorityRevocationResolver(store, { resolveVerificationKey: resolveKey })
const now = '2026-10-28T10:00:00.000Z'
const issueOptions = { now, resolveVerificationKey: resolveKey, resolveRevocation }

// The agent narrows notes:* to notes:read:* for a sub-agent.
const child = issueSubAuthorityDelegation(root,
  body('did:example:agent', 'did:example:subagent', root.delegation_id, ['notes:read:*'], 0, '00000000000000000000000000000011'),
  keys['did:example:agent'].privateKey, issueOptions)
store.track(child.delegation_id)

// A child that adds files:read is wider than its parent. The issuer refuses to sign it.
try {
  issueSubAuthorityDelegation(root,
    body('did:example:agent', 'did:example:subagent', root.delegation_id, ['files:read', 'notes:read:*'], 0, '00000000000000000000000000000012'),
    keys['did:example:agent'].privateKey, issueOptions)
} catch (e) { console.log('widening child refused:', /** @type {Error} */ (e).message) }

const check = (/** @type {string} */ at) => {
  const r = verifyAuthorityDelegationChain([root, child], { now: at, resolveVerificationKey: resolveKey, trustRoot: d => d.issuer === 'did:example:principal', resolveRevocation })
  return JSON.stringify({ state: r.state, failures: r.failures.map(f => ({ code: f.code, index: f.index })) })
}
console.log('chain at 10:00:', check(now))

// The principal revokes the root. The child has no record of its own and still fails.
const revocation = issueAuthorityRevocation(root, {
  now: '2026-10-28T10:05:00.000Z', revoker: 'did:example:principal',
  verification_method: 'did:example:principal#key-1', reason_code: 'task_complete',
  nonce: '000000000000000000000000000000bb',
}, keys['did:example:principal'].privateKey)
recordAuthorityRevocation(store, root, revocation, { resolveVerificationKey: resolveKey })
console.log('chain at 10:10, root revoked:', check('2026-10-28T10:10:00.000Z'))
```

```text
widening child refused: authority delegation does not narrow (SCOPE_WIDENING)
chain at 10:00: {"state":"valid","failures":[]}
chain at 10:10, root revoked: {"state":"invalid","failures":[{"code":"REVOKED","index":0}]}
```

The child carries no revocation record of its own. Its chain fails because the verifier's revocation source holds the root's revocation and checks every member.

## One chain per action

Each action is checked against one selected root to leaf chain. A verifier must not combine scopes or budgets from separate chains to assemble authority that no single chain grants. Composition across principals needs a separate profile. The SDK's `selectChainForAction` takes a `verifier` shared with the ledger, evaluates the chains an agent holds in order and selects the first one that verifies `valid` and covers every scope the action needs. It checks scope on the verified records and passes the verified handle to the reserver. Spend is reserved against that chain only. The draft does not state a selection rule, so this order is the SDK's own.

## Cumulative spend

### Specification

Draft -06 section 4.4 makes the signed `cumulative` value a ceiling for the whole subtree under a delegation, not an amount set aside for each child. At approval the enforcement boundary reserves the action's amount q in one atomic step over every bounded delegation in the selected chain, or against none. It checks the unit, each `per_action` limit, and that composed used plus q stays within each `cumulative` limit. Composed used is the reserved and committed amount at a delegation plus any exceptional commitment that section 4.4.1 records there.

The reservation is keyed by `action_ref`. Its footprint is the `action_ref`, the unit, the amount and the set of bounded delegations in the chain. A request with the same footprint while the reservation is still open is an idempotent retry and reserves nothing. A different footprint under the same `action_ref` is conflicting reuse and is rejected. After the reservation has been settled, or released in full after admission, a request under that `action_ref` is conflicting reuse even when its footprint matches, and the boundary must not answer it as a retry. Only a reservation cancelled before admission lets a later request reserve the same footprint again, and that request is a new reservation that has to pass every check at that moment.

Section 5.3 joins the approval and the reservation in one admission step. The boundary consumes the approval, checks that every delegation of the chain the decision evaluated is unrevoked under the revocation state it has accepted at that point and inside its validity interval, checks that this chain is the chain the reservation charged, and moves the reservation from reserved to admitted, all as one step. The approval must be eligible, which means unexpired and not already consumed. The step also refuses unless the boundary can establish a trusted reading of its clock for the step's effective time, and it enforces the decision's constraints inside the step. Where spend applies, an approval completes only the reservation instance placed when that approval was issued. The boundary binds an approval's `receipt_id` to at most one admission instance, and a reservation placed again after cancellation is admitted only under a new approval issued for it, with a different `receipt_id`. A refused step consumes no approval and changes no reservation. The boundary admits an `action_ref` at most once, makes the admitted state durable before it creates any instruction that can cause the effect, and runs the values, reversibility and reputation checks of section 5 inside the step. The admitted state records that the action may have been exposed. It is not evidence that an instruction was sent or that any effect occurred.

Each transition that returns capacity has its own condition.

- **Cancellation** applies only to a reservation the boundary has established was never admitted. The boundary's own durable record establishes that, because the boundary performs every admission itself. Section 4.4.1 restricts it further. Once competent charge evidence is accepted for an instance that was never admitted, its reserved amount stays held, the instance cannot be cancelled except through a covered replacement, and the boundary refuses any new reservation or admission under that `action_ref`, permanently, because the action it names may already have taken effect.
- **Release** applies after admission. The boundary returns an amount only where competent evidence establishes two propositions about it. The amount covers no chargeable contribution that occurred, and no later contribution under the same instance, `action_ref` and unit can consume it. An assertion by the acting agent, an action-result record whatever its status says, and the absence of an observation at the boundary, a timeout included, establish neither proposition, alone or together. Evidence that dispatch did not occur establishes them only where it also establishes that no instruction for the instance can still produce a charge. The absence of charge evidence is therefore not a reason to release.
- **Settlement** applies where competent evidence establishes the complete final charge d of an admitted instance. In one atomic step over every bounded delegation, the boundary commits the smaller of the amount still reserved and d less any exceptional commitment already attributed to that binding, and releases the rest. Which sources are competent for each proposition is profile content, and the draft names none.

A charge the ledger does not represent, such as a charge for an instance that was never admitted or a charge above the reserved amount, is recorded as a discrepancy under section 4.4.1. From then on the boundary refuses a new reservation or admission at an affected delegation where the known amount plus that step's amount would exceed the limit. Only an actor with reconciliation authority for the accounting domain, which is distinct from execution authority, reconciles a discrepancy, except for the steps that a policy authorized by a declared profile may perform. Resolving a discrepancy returns no capacity and does not lift the `action_ref` restriction.

Revocation, expiry or suspension of a delegation in the chain does not by itself release or reduce capacity already counted. The boundary does not refuse settlement, an eligible release or an eligible cancellation because the chain is no longer valid, and none of those transitions grants authority. A deployment with several processes needs one linearizable ledger for the authority tree. Without one, the current spend total is not established, because signatures fix the limits and not the running total.

The cumulative limit bounds what the boundary counts under delegated authority. It does not bound what an external system charges.

### Implementation status

`InMemoryAuthorityBudgetLedger` in 10.0.0 and the ledger in the Python SDK 5.0.1 follow the accounting of draft -04. The draft's Appendix A reports, from the source it read at the commits it names, that no released package performs the admission step of section 5.3, applies the section 5 checks at admission, or implements the accounting rules new in draft -05 or the discrepancy accounting of section 4.4.1. The ledger is a primitive a boundary can build on. It is not the boundary.

The ledger runs in one JavaScript process. Create one configured verifier and pass that same object to the ledger. This excerpt from `governed-action.mjs` uses the example's fixed clock:

```js
const verifier = createAuthorityChainVerifier({
  policyId: 'docs-example-policy-v1',
  revocationSourceId: 'docs-example-revocations',
  now: () => clock.now,
  resolveVerificationKey: resolveKey,
  trustRoot,
  resolveRevocation,
})
const ledger = new InMemoryAuthorityBudgetLedger(verifier, { now: () => clock.now })
```

Call `verifyAuthorityChainForBudget(rawChain, verifier)`. On success, check the action's scope on `checked.chain.records` and call `ledger.reserve(checked.chain, actionRef, unit, amountString)`. The records are a frozen snapshot. The result-only `verifyAuthorityDelegationChain` does not produce a handle for the ledger. The [Quickstart](/docs/quickstart/#the-boundary) shows scope checking and reservation together.

- `reserve(verifiedChain, actionRef, unit, amountString)` is keyed by `action_ref`, given as 64 lowercase hex characters. An identical retry returns `IDEMPOTENT`, and the same `action_ref` with a different unit, amount or set of bounded delegations returns `CONFLICT`. Unbounded members are not part of that set. Before any idempotent success or state change, the ledger checks the handle, the verifier identity and the consumer clock, and returns `AUTHORITY_UNVERIFIED`, `AUTHORITY_CONTEXT_MISMATCH` or `AUTHORITY_STALE` when those checks fail. The optional constructor setting `maxVerificationAgeMs` limits handle age.
- `markDispatched(actionRef)` takes no approval identifier and does not verify the chain, so it is a ledger mark and not the admission step.
- `commit(actionRef)` takes no amount and commits the whole reserved amount. There is no release on evidence and no settlement below the reserved amount.
- `cancel(actionRef)` acts only on a reservation in the reserved state.

Two answers differ from rules of draft -05 and -06. Appendix A.4 records both for the TypeScript and the Python ledger.

- A second `markDispatched` for the same `action_ref` returns `ok` with `IDEMPOTENT`. Under the draft a second admission admits nothing, and returning the earlier outcome is not itself prohibited, but this call cannot tie its answer to a presented approval.
- `reserve` with the same footprint after `commit` returns `ok` with `IDEMPOTENT`. The draft makes that conflicting reuse and forbids answering it as a retry.

The released ledger provides accounting primitives rather than a conforming enforcement boundary. An implementation claiming the enforcement boundary class must also satisfy the admission, accounting, recovery and evidence requirements of the current draft.

### Verification evidence

`ledger-rules.mjs` in `docs-src/examples/governed-action/` makes these calls against 10.0.0 with Node.js. Its output, which is also `expected-ledger-rules.txt`:

```text
reserve 3: {"ok":true,"code":"RESERVED","state":"reserved"}
markDispatched: {"ok":true,"code":"DISPATCHED","state":"dispatched"}
markDispatched again: {"ok":true,"code":"IDEMPOTENT","state":"dispatched"}
commit: {"ok":true,"code":"COMMITTED","state":"committed"}
reserve the same footprint after commit: {"ok":true,"code":"IDEMPOTENT","state":"committed"}
counter: {"reserved":"0","committed":"3"}
reserve 4 under a second action_ref: {"ok":true,"code":"RESERVED","state":"reserved"}
markDispatched: {"ok":true,"code":"DISPATCHED","state":"dispatched"}
cancel after markDispatched: {"ok":false,"code":"INVALID_STATE","state":"dispatched"}
```

The statements about the admission step and the newer accounting rules come from Appendix A of the draft, which read the TypeScript source at commit `d182475` (package version 9.0.4) and the Python source at commit `9f4330c` (version 5.0.0). Those readings and this run are the author's own, not independent reproduction.

## Revocation

Only the issuer of a delegation may revoke it, and revocation is irreversible. The SDK's revocation record is `AuthorityRevocationV1`, the format of draft section 4.5.2. In draft -06 that format is a Candidate feature. The draft requires revocation behavior of every verifier, and this particular record format only of an implementation that claims it.

| Member | Rule |
| --- | --- |
| `record_type`, `version` | `"aps:authority-revocation:v1"`, `"1.0"` |
| `delegation_id` | The revoked delegation |
| `revoker` | Equal to that delegation's `issuer` |
| `verification_method` | Resolved for the delegation's issuer at `revoked_at` |
| `revoked_at` | Exact UTC milliseconds, supplied by the caller |
| `reason_code` | Non-empty string. The draft fixes no vocabulary |
| `detail` | Optional. Absent rather than `null` when not given |
| `cascade_transaction_id` | Content-bound identity shared by every record one cascade produces |
| `nonce` | 32 lowercase hex characters |
| `revocation_id`, `signature` | Content address and Ed25519 signature, as for the delegation |

- `issueAuthorityRevocation(delegation, { now, revoker, verification_method, reason_code, detail?, nonce }, privateKey)` signs one.
- `recordAuthorityRevocation(store, delegation, candidate, { resolveVerificationKey })` verifies the candidate against the delegation and only then stores it. The first verified revocation for a delegation wins, and a later one leaves the stored record unchanged.
- `createAuthorityRevocationResolver(store, { resolveVerificationKey })` returns the `resolveRevocation` function the chain verifier needs. It answers `revoked` only for a stored record that verifies against the delegation, `active` only when the store tracks the delegation and holds no revocation for it, and `unknown` for everything else, including a store that has never seen the delegation.
- `InMemoryAuthorityRevocationStore` keeps both the tracked set and the records in process memory. Its `track(delegationId)` brings a delegation into its view. A durable store must make the first write one atomic conditional insert keyed by `delegation_id`.

A revocation takes effect for a verifier once that verifier's revocation source has it. Nothing makes it take effect for every verifier at the same moment. Until then, a verifier whose source cannot answer reports `indeterminate`. Draft section 5.3 also requires the enforcement boundary to recheck revocation inside the admission step, against the revocation state it has accepted at that point in its order, and not only when the decision was issued. No released package performs that step, as [Cumulative spend](#implementation-status) says.

A revoked grant, an expired grant and a rotated key are different states. Key rotation does not revoke a delegation, and expiry does not create a revocation record.

## What this does not cover

Activation conditions, suspension, purpose bounds, authority epochs and succession are in draft section 8. Each lifecycle mechanism there is a Candidate feature that an implementation only has to support when it claims it. Section 9 covers the relation between a decision and its effect. See [Status and conformance](/docs/status/).
