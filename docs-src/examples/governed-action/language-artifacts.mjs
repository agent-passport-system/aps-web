// Copyright (c) 2026 Tymofii Pidlisnyi
// SPDX-License-Identifier: Apache-2.0
// Writes one file of records signed by the TypeScript SDK, for the checks in ../languages.
// Every record has an altered copy, so each verifier is also seen refusing something.
// Usage: node language-artifacts.mjs <output.json>
import { writeFileSync } from 'node:fs'
import {
  generateKeyPair, joinSocialContract, countersignPassport, createDelegation, createReceipt,
  issueAuthorityRevocation, verifyPassport, verifyDelegation, verifyReceipt,
} from 'agent-passport-system'
import { runAll, grant, principal, agent, boundaryKey } from './governed-action.mjs'

const { allowed } = runAll()
const [decision, result] = allowed.receipts
const revocation = issueAuthorityRevocation(grant, {
  now: '2026-10-28T10:05:00.000Z', revoker: principal.id, verification_method: principal.vm,
  reason_code: 'task_complete', nonce: '000000000000000000000000000000cc',
}, principal.privateKey)

// Compatibility formats. They are stamped from the system clock, so this file changes on every run.
const issuer = generateKeyPair()
const member = joinSocialContract({ name: 'my-agent', mission: 'Research assistant', owner: 'alice', capabilities: ['web_search'], platform: 'node', models: [] })
const passport = countersignPassport(member.passport, issuer.privateKey, 'example-issuer')
const owner = generateKeyPair()
const delegation = createDelegation({ delegatedTo: member.publicKey, delegatedBy: owner.publicKey, scope: ['notes:read'], spendLimit: 10, maxDepth: 1, expiresInHours: 24, privateKey: owner.privateKey })
const receipt = createReceipt({
  agentId: member.agentId, delegationId: delegation.delegationId, delegation,
  action: { type: 'read', target: 'project-x', scopeUsed: 'notes:read' }, result: { status: 'success', summary: 'Read one note' },
  delegationChain: [owner.publicKey, member.publicKey], privateKey: member.keyPair.privateKey,
})
console.log('typescript', JSON.stringify({
  passport: verifyPassport(passport, { trustedIssuers: [issuer.publicKey] }).valid,
  delegation: verifyDelegation(delegation).valid,
  legacy_receipt: verifyReceipt(receipt, member.publicKey).valid,
}))

/** @template T @param {T} value @param {(copy: any) => void} change @returns {T} */
const altered = (value, change) => { const copy = structuredClone(value); change(copy); return copy }
writeFileSync(process.argv[2], JSON.stringify({
  now: new Date().toISOString(),
  keys: { [principal.id]: principal.publicKey, [agent.id]: agent.publicKey, [boundaryKey.id]: boundaryKey.publicKey },
  issuer: issuer.publicKey,
  agent_public_key: member.publicKey,
  delegation_v1: { good: grant, altered: altered(grant, c => { c.authority.spend.cumulative = '1000' }) },
  revocation_v1: { good: revocation, altered: altered(revocation, c => { c.reason_code = 'other' }) },
  decision_v1: { good: decision, altered: altered(decision, c => { c.issued_at = '2026-10-28T10:00:09.000Z' }) },
  result_v1: { good: result, altered: altered(result, c => { c.result.effect_ref = '0'.repeat(64) }) },
  evidence: allowed.evidence,
  passport: { good: passport, altered: altered(passport, c => { c.passport.mission = 'Something else' }) },
  delegation: { good: delegation, altered: altered(delegation, c => { c.spendLimit = 1000 }) },
  receipt: { good: receipt, altered: altered(receipt, c => { c.result.summary = 'Read nothing' }) },
}, null, 2))
