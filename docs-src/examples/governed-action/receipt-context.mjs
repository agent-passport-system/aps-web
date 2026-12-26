// Copyright (c) 2026 Tymofii Pidlisnyi
// SPDX-License-Identifier: Apache-2.0
// What verifyReceiptContext reports for one action receipt under four contexts: which checks
// ran, which did not, and the first reason for a rejection.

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
