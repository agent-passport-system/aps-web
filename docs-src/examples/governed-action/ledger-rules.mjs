// Copyright (c) 2026 Tymofii Pidlisnyi
// SPDX-License-Identifier: Apache-2.0
// What InMemoryAuthorityBudgetLedger in the installed package answers where draft-pidlisnyi-aps-05
// section 4.4 and section 5.3 state a different rule. Each line is a ledger call and its answer.

import { createHash } from 'node:crypto'
import {
  publicKeyFromPrivate, issueAuthorityDelegation, createAuthorityChainVerifier,
  verifyAuthorityChainForBudget, InMemoryAuthorityBudgetLedger,
} from 'agent-passport-system'

const privateKey = createHash('sha256').update('aps-docs-ledger-seed:principal').digest('hex')
const publicKey = publicKeyFromPrivate(privateKey)
/** @param {string} issuer @param {string} vm */
const resolveKey = (issuer, vm) => issuer === 'did:example:principal' && vm === 'did:example:principal#key-1'
  ? publicKey : { outcome: /** @type {const} */ ('not_found') }

const grant = issueAuthorityDelegation({
  record_type: 'aps:authority-delegation:v1', version: '1.0', parent_delegation_id: null,
  issuer: 'did:example:principal', subject: 'did:example:agent', verification_method: 'did:example:principal#key-1',
  issued_at: '2026-10-28T09:00:00.000Z', nonce: '000000000000000000000000000000a1',
  authority: {
    scope: { profile: 'aps-hierarchical-v1', grants: ['notes:*'] },
    spend: { mode: 'bounded', unit: 'usd-cents', per_action: '10', cumulative: '100' },
    depth: { remaining: 0 },
    time: { not_before: '2026-10-28T09:00:00.000Z', not_after: '2026-10-28T17:00:00.000Z' },
    reputation: { profile: 'aps-score-0-100-v1', ceiling: 100 },
    values: { profile: 'aps-values-identifiers-v1', required: [] },
    reversibility: { profile: 'aps-tci-v1', ceiling: 'compensable' },
  },
}, privateKey)

const now = () => '2026-10-28T10:00:00.000Z'
const verifier = createAuthorityChainVerifier({
  policyId: 'docs-ledger-policy-v1', revocationSourceId: 'docs-ledger-revocations', now,
  resolveVerificationKey: resolveKey, trustRoot: d => d.issuer === 'did:example:principal', resolveRevocation: () => 'active',
})
const ledger = new InMemoryAuthorityBudgetLedger(verifier, { now })
const checked = verifyAuthorityChainForBudget([grant], verifier)
if (!checked.ok) throw new Error('chain did not verify')

const show = (/** @type {string} */ label, /** @type {unknown} */ answer) => console.log(`${label}:`, JSON.stringify(answer))
const first = 'a'.repeat(64), second = 'b'.repeat(64)

show('reserve 3', ledger.reserve(checked.chain, first, 'usd-cents', '3'))
show('markDispatched', ledger.markDispatched(first))
show('markDispatched again', ledger.markDispatched(first))
show('commit', ledger.commit(first))
show('reserve the same footprint after commit', ledger.reserve(checked.chain, first, 'usd-cents', '3'))
show('counter', ledger.counter(grant.delegation_id))
show('reserve 4 under a second action_ref', ledger.reserve(checked.chain, second, 'usd-cents', '4'))
show('markDispatched', ledger.markDispatched(second))
show('cancel after markDispatched', ledger.cancel(second))
