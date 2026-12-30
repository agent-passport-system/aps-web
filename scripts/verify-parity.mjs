// Copyright (c) 2026 Tymofii Pidlisnyi
// SPDX-License-Identifier: Apache-2.0
//
// PARITY GATE: runs the BUILT browser bundle (assets/verify.js) and the SDK CLI's
// `agent-passport verify-bundle --json` over the same evidence bundles and compares each
// axis state, the overall state and the exit classification. The bundles are the demos of
// verify.html, whose expected states are listed here, and three that the SDK makes during
// the run: a good one, one changed after signing and one with another signer key. So the
// gate fails when the page is older than a change in how the SDK hashes or judges a bundle.
// It also runs the page's own script: a malformed or empty input has to replace the verdict before it.
//
//   node scripts/verify-parity.mjs [directory of an installed agent-passport-system]
//
// The default directory is node_modules/agent-passport-system, which this repository does
// not track. The docs check passes the SDK version that project-state.json names.

import vm from 'node:vm'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createHash, webcrypto } from 'node:crypto'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sdk = path.resolve(process.argv[2] ?? path.join(root, 'node_modules/agent-passport-system'))
const cli = path.join(sdk, 'dist/src/cli/index.js')
const bundlesDir = path.join(root, 'assets/demo-bundles')
if (!fs.existsSync(cli)) {
  console.error(`No installed agent-passport-system at ${sdk}.\nInstall it, or pass its directory: node scripts/verify-parity.mjs <directory>`)
  process.exit(1)
}
const version = JSON.parse(fs.readFileSync(path.join(sdk, 'package.json'), 'utf8')).version

// axes authority/action/revocation/evidence, overall, exit_reason
const EXPECTED = {
  'action-after-stale-revocation.json': 'ASSERTED/INVALID/STALE/EVALUATED INVALID axis_invalid',
  'fake-success-unilateral.json': 'ASSERTED/INVALID/STALE/EVALUATED INVALID axis_invalid',
  'payload-changed.json': 'ASSERTED/INVALID/STALE/EVALUATED INVALID axis_invalid',
  'valid.json': 'ASSERTED/RESOLVED/STALE/EVALUATED STALE ok',
  'wrong-audience.json': 'ASSERTED/INVALID/STALE/EVALUATED INVALID axis_invalid',
  'made-now.json': 'ASSERTED/MISSING/MISSING/EVALUATED MISSING ok',
  'made-now-changed.json': 'ASSERTED/MISSING/MISSING/INVALID INVALID axis_invalid',
  'made-now-other-key.json': 'UNKNOWN/UNKNOWN/UNKNOWN/UNKNOWN UNKNOWN manifest_signature_failed',
}

// exit_reason -> the process exit code the CLI uses for it.
const EXIT_CODE = {
  ok: 0,
  axis_invalid: 2,
  strict_missing: 2,
  bundle_unreadable: 3,
  manifest_signature_failed: 3,
}
const AXES = ['authority', 'action', 'revocation', 'evidence']
const show = r => `${AXES.map(a => r.axes[a]).join('/')} ${r.overall} ${r.exit_reason}`

// Load the built IIFE into a sandbox and pull out APSVerify.inspectBundle.
function loadBrowserVerifier() {
  const code = fs.readFileSync(path.join(root, 'assets/verify.js'), 'utf8')
  const sandbox = { TextEncoder, TextDecoder, crypto: webcrypto, console }
  vm.createContext(sandbox)
  vm.runInContext(code, sandbox)
  if (!sandbox.APSVerify || typeof sandbox.APSVerify.inspectBundle !== 'function') {
    throw new Error('browser bundle did not expose APSVerify.inspectBundle')
  }
  return sandbox.APSVerify.inspectBundle
}

function cliReport(file) {
  const r = spawnSync(process.execPath, [cli, 'verify-bundle', file, '--json'], { encoding: 'utf8' })
  if (!r.stdout) throw new Error(`the CLI printed no report for ${file}: ${r.stderr}`)
  return { ...JSON.parse(r.stdout), exit_code: r.status }
}

async function makeBundles(dir) {
  const { createEvidenceBundle, createPassport, publicKeyFromPrivate } = await import(pathToFileURL(path.join(sdk, 'dist/src/index.js')).href)
  const key = name => createHash('sha256').update(`aps-web-parity-seed:${name}`).digest('hex')
  const { signedPassport } = createPassport({
    agentId: 'parity-agent', agentName: 'Parity agent', ownerAlias: 'parity', mission: 'Read notes',
    capabilities: ['notes:read'], runtime: { platform: 'node', models: [], toolsCount: 0, memoryType: 'none' },
  })
  const good = createEvidenceBundle({
    members: [
      { member_id: 'passport-1', member_type: 'passport', payload: signedPassport },
      { member_id: 'delegation-1', member_type: 'delegation', payload: { delegation_id: 'sha256:example', scope: ['notes:read'] } },
    ],
    signerPrivateKey: key('signer'), signerPublicKey: publicKeyFromPrivate(key('signer')), createdAt: new Date().toISOString(),
  })
  const changed = structuredClone(good)
  changed.members[1].payload.scope = ['notes:write']
  const otherKey = { ...structuredClone(good), signer_public_key: publicKeyFromPrivate(key('someone-else')) }
  for (const [name, b] of [['made-now.json', good], ['made-now-changed.json', changed], ['made-now-other-key.json', otherKey]]) {
    fs.writeFileSync(path.join(dir, name), JSON.stringify(b))
  }
}

// Runs the inline script of verify.html on a few stand-in elements and returns what the
// page shows after each text is pasted and verified.
function pageVerdicts(texts) {
  const script = [...fs.readFileSync(path.join(root, 'verify.html'), 'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('vbVerify'))
  const elements = {}
  const element = () => ({ on: {}, addEventListener(type, fn) { this.on[type] = fn }, appendChild() {}, scrollIntoView() {}, classList: { add() {}, remove() {} } })
  const document = { getElementById: id => (elements[id] ??= element()), createElement: element }
  vm.runInNewContext(script, { document, window: { APSVerify: { inspectBundle } } })
  return texts.map(text => {
    elements.vbPaste.value = text
    try { elements.vbVerify.on.click() } catch { /* what stays on the page is what counts */ }
    return `${elements.vbOverall.textContent} ${elements.vbExit.textContent}`
  })
}

const inspectBundle = loadBrowserVerifier()
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'aps-parity-'))
let bad = 0
try {
  await makeBundles(temp)
  const files = [bundlesDir, temp].flatMap(d => fs.readdirSync(d).filter(f => f.endsWith('.json')).sort().map(f => path.join(d, f)))
  const unseen = Object.keys(EXPECTED).filter(name => !files.some(f => path.basename(f) === name))
  for (const name of unseen) { console.log(`DIFF   ${name}: not found`); bad++ }
  for (const file of files) {
    const name = path.basename(file)
    const command = cliReport(file)
    const page = inspectBundle(JSON.parse(fs.readFileSync(file, 'utf8')))
    const ok = show(command) === EXPECTED[name] && show(page) === EXPECTED[name] && command.exit_code === EXIT_CODE[page.exit_reason]
    if (!ok) bad++
    console.log(`${ok ? 'MATCH ' : 'DIFF  '} ${name}: ${show(page)}`)
    if (!ok) console.log(`       CLI ${show(command)} exit ${command.exit_code}\n       expected ${EXPECTED[name] ?? 'nothing, this bundle is not listed'}`)
  }
  const good = fs.readFileSync(path.join(bundlesDir, 'valid.json'), 'utf8')
  const malformed = ['', '   ', '{', 'null', '{"signer_public_key":"x","manifest":null,"members":[]}', '{"signer_public_key":"x","manifest":{},"members":[null]}', JSON.stringify({ ...JSON.parse(good), members: [null] })]
  for (const text of malformed) {
    const [first, second] = pageVerdicts([good, text])
    const ok = first === 'STALE exit_reason: ok' && /^(UNKNOWN|INVALID) exit_reason: (?!ok)/.test(second)
    if (!ok) bad++
    console.log(`${ok ? 'MATCH ' : 'DIFF  '} page after a good bundle, then ${JSON.stringify(text.slice(0, 56))}: ${second}`)
  }
  console.log(`verify.html against agent-passport-system ${version}: ${files.length} bundles and ${malformed.length} malformed inputs, ${bad} differences`)
} finally {
  fs.rmSync(temp, { recursive: true, force: true })
}
process.exit(bad === 0 ? 0 : 1)
