// Copyright (c) 2026 Tymofii Pidlisnyi
// SPDX-License-Identifier: Apache-2.0
//
// Signs the demo bundles of verify.html again with the installed SDK. Members and
// creation times stay as they are, only the manifest is new. Run it when a release
// changes how a bundle is hashed. The key seed is published and for these demos only.
//
//   node scripts/renew-demo-bundles.mjs

import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createEvidenceBundle, publicKeyFromPrivate } from 'agent-passport-system'

const dir = new URL('../assets/demo-bundles/', import.meta.url)
const signerPrivateKey = createHash('sha256').update('aps-web-demo-seed:bundle-signer').digest('hex')
for (const name of readdirSync(dir).filter(f => f.endsWith('.json')).sort()) {
  const old = JSON.parse(readFileSync(new URL(name, dir), 'utf8'))
  const bundle = createEvidenceBundle({
    members: old.members,
    signerPrivateKey,
    signerPublicKey: publicKeyFromPrivate(signerPrivateKey),
    createdAt: old.manifest.created_at,
  })
  if (JSON.stringify(bundle.members) !== JSON.stringify(old.members)) throw new Error(`${name}: members changed`)
  writeFileSync(new URL(name, dir), JSON.stringify(bundle, null, 2) + '\n')
  console.log(`signed ${name}`)
}
