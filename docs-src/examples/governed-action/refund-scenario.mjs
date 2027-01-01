// Copyright (c) 2026 Tymofii Pidlisnyi
// SPDX-License-Identifier: Apache-2.0
//
// The example on the "How APS works" page, with agent-passport-system 10.0.5.
// A shop owner lets a support agent issue refunds. The agent makes one refund, the owner
// withdraws the permission, and the next refund is refused. Every signed record is written
// to ./refund-evidence, so refund-verify.mjs can check it in another process.
//
// Fixed key seeds, nonces and times keep the output the same on every run. Never derive
// real keys this way.

import { createHash } from 'node:crypto'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import {
  publicKeyFromPrivate, issueAuthorityDelegation, issueAuthorityRevocation, recordAuthorityRevocation,
  InMemoryAuthorityRevocationStore, createAuthorityRevocationResolver, createAuthorityChainVerifier,
  verifyAuthorityChainForBudget, InMemoryAuthorityBudgetLedger, scopeGrantCovers,
  createActionReferenceInputV2, computeActionRefV2, computePayloadRefV1, buildDecisionRefV1,
  createReceiptV1, verifyReceiptV1,
} from 'agent-passport-system'

const sha256 = (/** @type {string} */ text) => createHash('sha256').update(text, 'utf8').digest('hex')
const party = (/** @type {string} */ id) => {
  const privateKey = sha256(`aps-docs-refund-seed:${id}`)
  return { id, vm: `${id}#key-1`, privateKey, publicKey: publicKeyFromPrivate(privateKey) }
}
const owner = party('did:example:shop-owner')
const agent = party('did:example:support-agent')
const boundary = party('did:example:refund-service')
const parties = [owner, agent, boundary]
/** @param {string} id @param {string} vm */
const resolveKey = (id, vm) => parties.find(p => p.id === id && p.vm === vm)?.publicKey ?? { outcome: /** @type {const} */ ('not_found') }
const receiptKey = (/** @type {string} */ id, /** @type {string} */ vm) => parties.find(p => p.id === id && p.vm === vm)?.publicKey
const signer = (/** @type {typeof owner} */ p) => [{ signer: p.id, key_id: p.vm, private_key: p.privateKey }]

const clock = { now: '2026-10-28T10:00:00.000Z' }
const evidence = new URL('./refund-evidence/', import.meta.url)
rmSync(evidence, { recursive: true, force: true })
mkdirSync(evidence)
const save = (/** @type {string} */ name, /** @type {unknown} */ value) => writeFileSync(new URL(name, evidence), JSON.stringify(value, null, 2) + '\n')

// 1. The owner signs the permission: refunds only, 50 at a time, 200 in total, today only.
const grant = issueAuthorityDelegation({
  record_type: 'aps:authority-delegation:v1', version: '1.0', parent_delegation_id: null,
  issuer: owner.id, subject: agent.id, verification_method: owner.vm,
  issued_at: '2026-10-28T09:00:00.000Z', nonce: '40000000000000000000000000000001',
  authority: {
    scope: { profile: 'aps-hierarchical-v1', grants: ['orders:refund:*'] },
    spend: { mode: 'bounded', unit: 'example:usd', per_action: '50', cumulative: '200' },
    depth: { remaining: 0 },
    time: { not_before: '2026-10-28T09:00:00.000Z', not_after: '2026-10-28T17:00:00.000Z' },
    reputation: { profile: 'aps-score-0-100-v1', ceiling: 100 },
    values: { profile: 'aps-values-identifiers-v1', required: [] },
    reversibility: { profile: 'aps-tci-v1', ceiling: 'compensable' },
  },
}, owner.privateKey)
save('1-permission.json', grant)
console.log('1. permission signed: refunds up to 50, 200 in total, until 17:00')

// The refund service is the enforcement boundary. Only its code can call the payment provider.
const revocations = new InMemoryAuthorityRevocationStore()
revocations.track(grant.delegation_id)
const verifier = createAuthorityChainVerifier({
  policyId: 'refund-policy-v1', revocationSourceId: 'refund-service-revocations', now: () => clock.now,
  resolveVerificationKey: resolveKey, trustRoot: root => root.issuer === owner.id,
  resolveRevocation: createAuthorityRevocationResolver(revocations, { resolveVerificationKey: resolveKey }),
})
const ledger = new InMemoryAuthorityBudgetLedger(verifier, { now: () => clock.now })
const seen = new Set()
let paymentCalls = 0
const paymentProvider = (/** @type {string} */ order, /** @type {string} */ amount) => { paymentCalls += 1; return `refunded ${amount} on ${order}` }

/** @param {string} order @param {string} amount @param {string} nonce */
function agentAsks(order, amount, nonce) {
  const scope = `orders:refund:${order}`
  const action = createActionReferenceInputV2({
    agent_id: agent.id, action_type: 'orders.refund', target: scope,
    payload_ref: computePayloadRefV1({ amount }), scope_required: [scope], issued_at: clock.now, nonce,
  })
  const request = createReceiptV1({
    profile: 'aps-receipt-v1', receipt_type: 'aps:action-intent:v1', issuer: agent.id, subject_agent: agent.id,
    action_ref: computeActionRefV2(action), delegation_ref: grant.delegation_id, issued_at: clock.now,
    evidence_refs: [], result: { profile: 'aps-action-intent-result-v1', status: 'declared' },
  }, signer(agent))
  return { order, amount, scope, action, request }
}

/** @param {ReturnType<typeof agentAsks>} ask */
function refundService({ order, amount, scope, action, request }) {
  const ref = computeActionRefV2(action)
  // The signed request has to match this exact action and amount, and it works once.
  if (verifyReceiptV1(request, receiptKey).status !== 'valid' || request.action_ref !== ref
    || action.payload_ref !== computePayloadRefV1({ amount }) || seen.has(ref)) throw new Error('request refused')
  seen.add(ref)

  // Check the permission now: signature, dates, withdrawal, scope, then the spending limit.
  const checked = verifyAuthorityChainForBudget([grant], verifier)
  /** @type {string | null} */
  let reason = checked.ok ? null : checked.result.failures[0].code
  if (checked.ok && !grant.authority.scope.grants.some(g => scopeGrantCovers(g, scope))) reason = 'SCOPE_NOT_GRANTED'
  if (checked.ok && !reason) {
    const reserved = ledger.reserve(checked.chain, ref, 'example:usd', amount)
    if (!reserved.ok) reason = reserved.code
  }

  // Sign the decision, allowed or refused, before anything happens.
  const permit = reason === null
  const output = {
    profile: /** @type {const} */ ('aps-core-decision-output-v1'), verdict: permit ? /** @type {const} */ ('permit') : /** @type {const} */ ('deny'),
    effective_authority_ref: permit ? grant.delegation_id.slice('sha256:'.length) : null, constraints: [],
    valid_until: permit ? new Date(Date.parse(clock.now) + 60_000).toISOString() : null,
  }
  const basis = {
    authority_state: { chain_state: checked.result.state, delegation_ids: [grant.delegation_id] },
    policy_input: { policy: 'refund-policy-v1', order, amount },
    decision_context: { now: clock.now, boundary: boundary.id, reason }, decision_output: output,
  }
  const { decision_ref } = buildDecisionRefV1({ action_ref: ref, ...basis })
  const common = { profile: /** @type {const} */ ('aps-receipt-v1'), issuer: boundary.id, subject_agent: agent.id, action_ref: ref, delegation_ref: grant.delegation_id, decision_ref, evidence_refs: [] }
  const decision = createReceiptV1({ ...common, receipt_type: 'aps:policy-decision:v1', issued_at: clock.now, result: { ...output }, prev: request.receipt_id }, signer(boundary))
  if (!permit) return { reason, basis, decision, result: null }

  // This example runs in one step, so nothing can change between the check and the call.
  // A real service checks the permission again right before it pays.
  ledger.markDispatched(ref)
  const effect = paymentProvider(order, amount)
  ledger.commit(ref)
  const result = createReceiptV1({
    ...common, receipt_type: 'aps:action-result:v1', issued_at: new Date(Date.parse(clock.now) + 1000).toISOString(),
    result: { profile: 'aps-action-result-v1', status: 'succeeded', effect_ref: sha256(effect), error_code: null }, prev: decision.receipt_id,
  }, signer(boundary))
  return { reason, basis, decision, result }
}

// 2. The agent asks for a refund of 20. The service allows it and calls the payment provider.
const first = refundService(agentAsks('order-1001', '20', '50000000000000000000000000000001'))
save('2-first-refund.json', { basis: first.basis, decision: first.decision, result: first.result })
console.log('2. refund of 20 on order-1001:', first.decision.result.verdict, '| payment provider calls:', paymentCalls)

// 3. The owner withdraws the permission.
clock.now = '2026-10-28T10:05:00.000Z'
const withdrawal = issueAuthorityRevocation(grant, {
  now: clock.now, revoker: owner.id, verification_method: owner.vm, reason_code: 'permission_withdrawn',
  nonce: '400000000000000000000000000000aa',
}, owner.privateKey)
const recorded = recordAuthorityRevocation(revocations, grant, withdrawal, { resolveVerificationKey: resolveKey })
save('3-withdrawal.json', withdrawal)
console.log('3. permission withdrawn at 10:05, recorded by the service:', recorded.recorded)

// 4. The agent still holds the signed permission and asks again.
clock.now = '2026-10-28T10:10:00.000Z'
const second = refundService(agentAsks('order-1002', '15', '50000000000000000000000000000002'))
save('4-second-refund.json', { basis: second.basis, decision: second.decision, result: second.result })
console.log('4. refund of 15 on order-1002:', second.decision.result.verdict, second.reason, '| payment provider calls:', paymentCalls)

save('public-keys.json', parties.map(p => ({ id: p.id, key_id: p.vm, public_key: p.publicKey })))
