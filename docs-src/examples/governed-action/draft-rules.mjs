// Copyright (c) 2026 Tymofii Pidlisnyi
// SPDX-License-Identifier: Apache-2.0
// Chain verification inputs whose result draft-pidlisnyi-aps-05 fixed, run against the installed package.
// Records the verifier must reject are signed directly, because the issuer refuses to sign them.

import { createHash } from 'node:crypto'
import {
  publicKeyFromPrivate, issueAuthorityDelegation, verifyAuthorityDelegationChain,
  computeAuthorityDelegationId, signAuthorityDelegation,
} from 'agent-passport-system'

const key = (/** @type {string} */ label) => {
  const privateKey = createHash('sha256').update(`aps-docs-rules-seed:${label}`).digest('hex')
  return { privateKey, publicKey: publicKeyFromPrivate(privateKey) }
}
const P = key('principal'), A = key('agent')
/** @type {Record<string, { privateKey: string, publicKey: string }>} */
const keys = { 'did:example:principal': P, 'did:example:agent': A, 'did:example:AGENT': A }
/** @param {string} issuer @param {string} vm */
const resolveKey = (issuer, vm) =>
  vm === `${issuer}#key-1` && issuer in keys ? keys[issuer].publicKey : { outcome: /** @type {const} */ ('not_found') }

/**
 * @param {string} issuer @param {string} subject @param {string | null} parent @param {string[]} grants
 * @param {number} depth @param {string} nonce
 * @param {{ issued_at?: string, not_before?: string, values?: string[] }} [extra]
 */
const body = (issuer, subject, parent, grants, depth, nonce, extra = {}) => ({
  record_type: /** @type {const} */ ('aps:authority-delegation:v1'), version: /** @type {const} */ ('1.0'),
  parent_delegation_id: parent, issuer, subject, verification_method: `${issuer}#key-1`,
  issued_at: extra.issued_at ?? '2026-10-28T09:00:00.000Z', nonce,
  authority: {
    scope: { profile: /** @type {const} */ ('aps-hierarchical-v1'), grants },
    spend: { mode: /** @type {const} */ ('unbounded') },
    depth: { remaining: depth },
    time: { not_before: extra.not_before ?? '2026-10-28T09:00:00.000Z', not_after: '2026-10-28T17:00:00.000Z' },
    reputation: { profile: /** @type {const} */ ('aps-score-0-100-v1'), ceiling: 100 },
    values: { profile: /** @type {const} */ ('aps-values-identifiers-v1'), required: extra.values ?? [] },
    reversibility: { profile: /** @type {const} */ ('aps-tci-v1'), ceiling: /** @type {const} */ ('compensable') },
  },
})
/** @param {ReturnType<typeof body>} b @param {string} privateKey */
const sign = (b, privateKey) => {
  const unsigned = { ...b, delegation_id: computeAuthorityDelegationId(b) }
  return { ...unsigned, signature: signAuthorityDelegation(unsigned, privateKey) }
}
/** @param {string} label @param {any[]} chain @param {{ revoked?: string[], unknown?: string[] }} [status] */
const check = (label, chain, status = {}) => {
  const r = verifyAuthorityDelegationChain(chain, {
    now: '2026-10-28T10:10:00.000Z', resolveVerificationKey: resolveKey,
    trustRoot: d => d.issuer === 'did:example:principal',
    resolveRevocation: d => status.revoked?.includes(d.delegation_id) ? 'revoked'
      : status.unknown?.includes(d.delegation_id) ? 'unknown' : 'active',
  })
  console.log(`${label}:`, JSON.stringify({ state: r.state, failures: r.failures.map(f => ({ code: f.code, index: f.index })) }))
}

const root = sign(body('did:example:principal', 'did:example:agent', null, ['notes:*'], 1, '00000000000000000000000000000010'), P.privateKey)

// Scope grant syntax, section 4.2: "a::b", "a:" and ":a" are not grants.
for (const grant of ['a::b', 'a:', ':a']) {
  const b = body('did:example:principal', 'did:example:agent', null, [grant], 1, '00000000000000000000000000000020')
  try { issueAuthorityDelegation(b, P.privateKey); console.log(`issue grant ${JSON.stringify(grant)}: signed`) }
  catch (e) { console.log(`issue grant ${JSON.stringify(grant)}: refused,`, /** @type {Error} */ (e).message) }
  check(`verify grant ${JSON.stringify(grant)}`, [sign(b, P.privateKey)])
}

// Identifier comparison, section 4.3: bytes, so did:example:AGENT is not did:example:agent.
check('child issuer differs from parent subject in case', [root,
  sign(body('did:example:AGENT', 'did:example:subagent', root.delegation_id, ['notes:read:*'], 0, '00000000000000000000000000000031'), A.privateKey)])

// Order of values.required, section 4.2: UTF-16 code units, so U+1F600 sorts before U+FF5E.
check('values.required in UTF-16 order', [sign(body('did:example:principal', 'did:example:agent', null, ['notes:*'], 1,
  '00000000000000000000000000000040', { values: ['\u{1F600}', '～'] }), P.privateKey)])
check('values.required in UTF-8 byte order', [sign(body('did:example:principal', 'did:example:agent', null, ['notes:*'], 1,
  '00000000000000000000000000000041', { values: ['～', '\u{1F600}'] }), P.privateKey)])

// Child issuance time, section 4.2: compared with the parent's window only.
// A revoked parent is reported in the revocation phase of section 4.3.
const lateChild = sign(body('did:example:agent', 'did:example:subagent', root.delegation_id, ['notes:read:*'], 0,
  '00000000000000000000000000000051', { issued_at: '2026-10-28T10:05:00.000Z', not_before: '2026-10-28T10:05:00.000Z' }), A.privateKey)
check('child signed after the parent was revoked', [root, lateChild], { revoked: [root.delegation_id] })
check('same chain, parent revocation unknown', [root, lateChild], { unknown: [root.delegation_id] })
check('child signed before the parent window opens', [root, sign(body('did:example:agent', 'did:example:subagent', root.delegation_id,
  ['notes:read:*'], 0, '00000000000000000000000000000052', { issued_at: '2026-10-28T08:00:00.000Z' }), A.privateKey)])
