// Copyright (c) 2026 Tymofii Pidlisnyi
// SPDX-License-Identifier: Apache-2.0
//
// The accountant's side of the "How APS works" example. It runs in its own process, holds
// no private key and contacts nobody. It reads the files in ./refund-evidence.
// In real use the public keys come from a source the accountant already trusts, never from
// the same folder as the records.

import { readFileSync } from 'node:fs'
import {
  verifyAuthorityDelegationChain, verifyAuthorityRevocation, verifyReceiptWithDecisionV1,
} from 'agent-passport-system'

const read = (/** @type {string} */ name) => JSON.parse(readFileSync(new URL(`./refund-evidence/${name}`, import.meta.url), 'utf8'))
const keys = read('public-keys.json')
/** @param {string} id @param {string} vm @returns {string | undefined} */
const receiptKey = (id, vm) => keys.find((/** @type {any} */ k) => k.id === id && k.key_id === vm)?.public_key
/** @param {string} id @param {string} vm */
const resolveKey = (id, vm) => receiptKey(id, vm) ?? { outcome: /** @type {const} */ ('not_found') }

const permission = read('1-permission.json')
const withdrawal = read('3-withdrawal.json')
const withdrawn = verifyAuthorityRevocation(withdrawal, permission, { resolveVerificationKey: resolveKey })
console.log('withdrawal signed by the owner:', withdrawn.state)

// Was the permission in force at a given time? Uses the time the owner signed.
const inForce = (/** @type {string} */ at) => {
  const r = verifyAuthorityDelegationChain([permission], {
    now: at, resolveVerificationKey: resolveKey,
    trustRoot: root => root.issuer === 'did:example:shop-owner',
    resolveRevocation: () => withdrawn.state !== 'valid' ? 'unknown' : withdrawal.revoked_at <= at ? 'revoked' : 'active',
  })
  return r.state === 'valid' ? 'in force' : `not in force (${r.failures[0].code})`
}

for (const name of ['2-first-refund.json', '4-second-refund.json']) {
  const { basis, decision, result } = read(name)
  const opts = { boundaryIdentity: 'did:example:refund-service' }
  const d = verifyReceiptWithDecisionV1(decision, basis, receiptKey, opts)
  const r = result && verifyReceiptWithDecisionV1(result, basis, receiptKey, { ...opts, predecessor: decision })
  const matches = d.status === 'valid' && d.decision_ref_bound === true
  console.log(`${basis.policy_input.order}: ${decision.result.verdict} | permission ${inForce(decision.issued_at)} | decision ${matches ? 'valid' : 'not valid'} | result ${r ? r.status : 'none'}`)
}

// Change the refused decision to an allowed one and check again.
const { basis, decision } = read('4-second-refund.json')
const altered = structuredClone(decision)
altered.result.verdict = 'permit'
console.log('altered copy:', verifyReceiptWithDecisionV1(altered, basis, receiptKey, { boundaryIdentity: 'did:example:refund-service' }).status)
