---
title: Receipt families and verification
description: Which verifier each APS receipt family goes to, what each ReceiptV1 stage requires, the verification axes and their states, and what a valid result does not authorize.
---

## Routing table

Send each artifact to the verifier for its own family. A verifier for one family does not judge another, and the families are not translated into each other.

| Family | How to recognize it | Produced by | Canonical form | Verified by | What the caller supplies |
| --- | --- | --- | --- | --- | --- |
| Draft-native `ReceiptV1` | `"profile": "aps-receipt-v1"` and a `receipt_type` | `createReceiptV1` | RFC 8785 JCS with domain tags | `verifyReceiptV1`, `verifyReceiptV1Serialized`, `verifyReceiptWithDecisionV1` | A key resolver, the expected boundary identity, the decision evidence and optionally the predecessor receipt |
| Accountability receipts | A `claim_type` such as `aps:action:v1`, with `scope_of_claim` | `createActionReceipt` and its siblings | RFC 8785 JCS | `verifyActionReceipt` for integrity, `verifyReceiptContext` for the context layer | Every context fact, including the trusted signers and the expected action. Read `coverage` together with `valid`, see [Receipts](/docs/receipts/#check-the-coverage-not-only-valid) |
| Compatibility `ActionReceipt` | camelCase members such as `receiptId` and `delegationId` | `recordWork`, `createReceipt` | Legacy `canonicalize`, nulls dropped | `verifyReceipt(receipt, agentPublicKey)` | The agent's public key |
| Evidence bundle | `"profile": "aps:evidence-bundle:v1"` in its manifest | `createEvidenceBundle` | Per member | `verifyEvidenceBundle`, CLI `verify-bundle` | The bundle file |

`verifyActionReceipt(receipt)` takes only the receipt. It checks content, hash and signature against the key the receipt names in `signer_did`. That shows the holder of that key signed. Whether that key belongs to a gateway the relying party trusts is the relying party's own check.

## ReceiptV1 stages

`ReceiptV1` has a closed set of members: `profile`, `receipt_id`, `receipt_type`, `issuer`, `subject_agent`, `action_ref`, `delegation_ref`, `decision_ref` when the stage needs it, `issued_at`, `evidence_refs`, `result`, `prev` when the stage needs it, and `signatures`. The issuer's signature is required.

| `receipt_type` | Signed by | `prev` | `decision_ref` | `result` |
| --- | --- | --- | --- | --- |
| `aps:action-intent:v1` | The acting agent. `issuer` equals `subject_agent` | Absent | Absent | Exactly `{ "profile": "aps-action-intent-result-v1", "status": "declared" }` |
| `aps:policy-decision:v1` | The enforcement boundary | Required | Required | A `CoreDecisionOutputV1`: `verdict` `permit`, `deny` or `narrow`, `effective_authority_ref`, sorted `constraints`, and `valid_until`. A deny has `null` for both `effective_authority_ref` and `valid_until`. A permit or narrow needs `valid_until` later than `issued_at` |
| `aps:action-result:v1` | The enforcement boundary | Required, the policy-decision `receipt_id` | Required | `{ "profile": "aps-action-result-v1", "status", "effect_ref", "error_code" }`. `succeeded` needs an `effect_ref` and a null `error_code`. `failed` needs a non-empty `error_code`. `unknown` has both null |

`delegation_ref` is the leaf `delegation_id`, with its `sha256:` prefix. The stage check verifies its form only. It does not look up the delegation.

`decision_ref` is computed by `buildDecisionRefV1` from the `action_ref` and four inputs: the authority state, the policy input, the decision context and the decision output. Each is digested under its own tag and the five are combined. See [Signed bytes](/docs/signed-bytes/#per-artifact).

## What the draft requires

Draft -06 section 7.6 orders a verifier's checks: parse and closed schema, recompute `receipt_id`, resolve signer authority at `issued_at` and compare the issuer with the expected boundary where one is supplied, verify the required signatures, recompute `action_ref` from an independently supplied action input, check `delegation_ref` against the selected chain and verify that chain, recompute `decision_ref`, validate `prev` and the stage transition, report the approval's consumption and eligibility, and resolve the evidence the verifier's policy requires. The rules below are the ones that most often decide a result.

- **Action binding.** It is established only against an independently supplied action input. Without one, the axis is not established, which is indeterminate. With one, the input's `agent_id` must equal the record's `subject_agent`, and a mismatch is invalid.
- **Delegation.** Where a chain is supplied, `delegation_ref` must equal the selected leaf's `delegation_id` byte for byte, and a mismatch is invalid. Without a chain, only its form is checked and the axis is never reported valid.
- **Actor relation**, new in draft -05. Where `subject_agent` differs from the subject of the selected leaf, only a feature the verifier claims that decides the relation can establish it, such as the binding modes of section 8.3.7. If that feature establishes that the actor holds the authority, the delegation axis takes the chain's result. If it establishes that the actor is excluded, the axis is invalid with `ACTOR_RELATION_EXCLUDED`. If it can establish neither, or no claimed feature decides the relation, the axis is not established with `ACTOR_RELATION_NOT_ESTABLISHED`, which is indeterminate and never valid. Binding terms of a form the feature does not cover make the axis unsupported. None of these findings changes the chain result itself, and an enforcement boundary refuses admission under a record whose actor relation axis is not valid.
- **Stage continuity**, new in draft -05. It applies to an action-result record and to a policy-decision record. An action-intent record has no predecessor. Where the verifier holds the record `prev` names, it recomputes that record's `receipt_id`, checks that it is the required stage, a policy-decision for an action-result and an action-intent for a policy-decision, and checks that `subject_agent`, `action_ref` and `delegation_ref` equal the predecessor's. For an action-result it also checks that `decision_ref` equals the predecessor's. An action-result whose predecessor is a deny is invalid, because a deny is terminal and is never the consumed decision. Any difference is invalid, with a reason naming the member or stage that differs. A predecessor the verifier cannot obtain makes the axis not established, which is indeterminate and never invalid, because a missing record is a gap in the verifier's evidence and not a defect in the receipt.
- **Approval state.** Only a permit or narrow policy-decision is an approval. A deny is terminal and is not an approval, so the approval state finding applies to a permit or narrow record and to the approval that an action-result's predecessor names. Whether an approval was consumed is enforcement boundary state keyed by its `receipt_id`, not content of the record. A verifier without that state reports consumption as not established, and still reports the approval not eligible for a new admission where its expiry is established from the record. Not eligible is reported on its own axis and does not make the record invalid.
- **Principal association.** A verifier must not report an action as taken for a principal unless the principal's association with the accepted authority lineage is established under a profile or trust policy it applies. When it cannot, it keeps three cases apart: the evidence is unavailable, competent sources conflict, or a competent source establishes a different authority context.

The result keeps artifact integrity, signer authority, action binding, delegation validity, decision binding, stage continuity, boundary identity, approval state and evidence resolution as separate axes. An invalid cryptographic or structural check is invalid. Missing live state is indeterminate. An unknown required profile is unsupported. A limit the verifier itself reaches, such as a nesting depth, a wire size or a chain length, is indeterminate with a reason naming the limit, never invalid, because a verifier with a higher limit can continue evaluating the same bytes. A caller must not collapse indeterminate or unsupported into valid.

## Verification axes in the SDK

`verifyReceiptWithDecisionV1(receipt, decision, resolveKey, options)` reports each check on its own axis. These are the axes for the [Quickstart](/docs/quickstart/) allowed action, under five sets of options. The program is `receipt-axes.mjs` in `docs-src/examples/governed-action/`:

```js
// Copyright (c) 2026 Tymofii Pidlisnyi
// SPDX-License-Identifier: Apache-2.0
// The verification axes of verifyReceiptWithDecisionV1, on the Quickstart's allowed action,
// under five sets of options. Each axis keeps its own state.

import { verifyReceiptWithDecisionV1 } from 'agent-passport-system'
import { runAll, resolveReceiptKey, boundaryKey } from './governed-action.mjs'

const { allowed } = runAll()
const [decision, result] = allowed.receipts
const evidence = /** @type {NonNullable<typeof allowed.evidence>} */ (allowed.evidence)

const show = (/** @type {string} */ label, /** @type {any} */ v) => console.log(label.padEnd(34), JSON.stringify({
  status: v.status,
  boundary_identity: v.stage.boundary_identity,
  signer_authority: v.receipt.signer_authority,
  decision_ref_bound: v.decision_ref_bound,
  decision_output_bound: v.decision_output_bound,
  temporal_relation_valid: v.temporal_relation_valid,
  predecessor_bound: v.predecessor_bound,
  errors: v.errors,
}))

show('decision, boundary supplied', verifyReceiptWithDecisionV1(decision, evidence, resolveReceiptKey, { boundaryIdentity: boundaryKey.id }))
show('decision, no boundary identity', verifyReceiptWithDecisionV1(decision, evidence, resolveReceiptKey))
show('result, predecessor supplied', verifyReceiptWithDecisionV1(result, evidence, resolveReceiptKey, { boundaryIdentity: boundaryKey.id, predecessor: decision }))
show('result, predecessor option absent', verifyReceiptWithDecisionV1(result, evidence, resolveReceiptKey, { boundaryIdentity: boundaryKey.id }))
show('result, predecessor: null', verifyReceiptWithDecisionV1(result, evidence, resolveReceiptKey, { boundaryIdentity: boundaryKey.id, predecessor: null }))
```

```text
decision, boundary supplied        {"status":"valid","boundary_identity":"verified","signer_authority":"verified","decision_ref_bound":true,"decision_output_bound":true,"temporal_relation_valid":true,"predecessor_bound":"not_checked","errors":[]}
decision, no boundary identity     {"status":"indeterminate","boundary_identity":"not_established","signer_authority":"verified","decision_ref_bound":false,"decision_output_bound":"not_applicable","temporal_relation_valid":false,"predecessor_bound":"not_checked","errors":["receipt_indeterminate","stage_indeterminate"]}
result, predecessor supplied       {"status":"valid","boundary_identity":"verified","signer_authority":"verified","decision_ref_bound":true,"decision_output_bound":"not_applicable","temporal_relation_valid":"not_applicable","predecessor_bound":true,"errors":[]}
result, predecessor option absent  {"status":"valid","boundary_identity":"verified","signer_authority":"verified","decision_ref_bound":true,"decision_output_bound":"not_applicable","temporal_relation_valid":"not_applicable","predecessor_bound":"not_checked","errors":[]}
result, predecessor: null          {"status":"indeterminate","boundary_identity":"verified","signer_authority":"verified","decision_ref_bound":true,"decision_output_bound":"not_applicable","temporal_relation_valid":"not_applicable","predecessor_bound":"not_established","errors":["predecessor_not_supplied"]}
```

What the states mean:

- `not_checked`: nobody asked for this check. `predecessor_bound` is `not_checked` unless `options` has a `predecessor` property.
- `not_applicable`: the check does not apply to this stage, for example the decision output comparison on an action result.
- `not_established`: the check was asked for and could not be made. Passing `predecessor: null`, which is what a lookup miss produces, gives `not_established` and an `indeterminate` result, never `valid`. Without `boundaryIdentity`, `boundary_identity` is `not_established` and the result is `indeterminate`.
- `false` on a later flag can mean that check never ran. The composite stops at the first stage that does not pass, so in the second line `decision_ref_bound` and `temporal_relation_valid` are `false` because the run stopped at the boundary identity, with `errors` naming why. Read `status` and `errors` first.

Collapsing these into one boolean loses the difference between a check that failed, one that was not made, and one that did not apply.

### Where 10.0.3 differs from the draft

The axes above are what `verifyReceiptWithDecisionV1` in 10.0.3 reports. They do not map one for one onto the axes of section 7.6.

- The predecessor check is opt-in and off by default. `predecessor_bound` is `not_checked` unless `options` has a `predecessor` property. Under the draft, a verifier that holds the predecessor checks stage continuity, so a caller that holds it should pass it.
- When the predecessor is supplied, 10.0.3 checks the stage continuity links of section 7.6 step 9 for an action-result and for a policy-decision: the predecessor's receipt type, its recomputed `receipt_id` against `prev`, and equal `subject_agent`, `action_ref` and `delegation_ref`. For an action-result it also rejects a deny predecessor and compares `decision_ref`. 9.0.4 compared only the recomputed `receipt_id` and the `decision_ref` and did not check a policy-decision against its action-intent, as [GHSA-57qq-v96c-gwgm](https://github.com/agent-passport-system/agent-passport-system/security/advisories/GHSA-57qq-v96c-gwgm) records.
- It does not verify the predecessor's own signatures, so run the verifier over the predecessor as well.
- A supplied predecessor that is not the record `prev` names is reported `invalid`. Section 7.6 can also be read as giving `not_established` in that case, and the draft does not settle it.
- The composite takes no action input object, so it does not recompute `action_ref` or compare `agent_id` with `subject_agent`. It takes no chain, so `delegation_ref` is checked for form only.
- The package contains no `ACTOR_RELATION_` reason code, and the composite reports no actor relation axis.
- It does not consume a `receipt_id` and does not report approval consumption.

These statements come from the 10.0.3 source. The draft's Appendix A, Table 7, describes 9.0.4: it records the opt-in check and that no source was read for the actor relation codes.

## What a valid result does not do

A `valid` composite result means the checks performed by the released verifier succeeded. It does not establish that every verification requirement of section 7.6 was satisfied. Those checks are the envelope, the signer key, the stage rules the SDK implements, the binding to the decision evidence and, when asked, the predecessor check above. The verifier does not:

- authorize dispatch,
- consume the `receipt_id` or enforce single use,
- recheck revocation or time at admission,
- reserve spend.

Those belong to the enforcement boundary, which under draft -06 section 5.3 does them in one admission step. No released package performs that step, as [Authority and revocation](/docs/authority/#implementation-status) says. A signed `aps:action-result:v1` with `status` `succeeded` is the boundary's statement about the effect, under the boundary's key. A stronger claim, that the resource itself recorded the effect, needs a record signed by the resource or other independent evidence.

## Where the rules come from

The requirements are from `draft-pidlisnyi-aps-06` section 7, which carries the section 7.6 rules of draft -05 unchanged. The stage table and the SDK axes were read from the SDK's `src/v2/receipt-core/` at commit `f95c916`: `stage.ts` for the stage table, `composite.ts` for the axes, and `receipt.ts` for the envelope and signatures. The differences above were read from the published 10.0.3, whose `predecessor.js` documents the scope of its predecessor check.
