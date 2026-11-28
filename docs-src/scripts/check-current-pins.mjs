// Current install pins must match project-state.json.
//
// The install commands on the docs pages and in the llms files say which release a
// reader installs today. They are edited by hand after a smoke check, because a pin is
// a tested claim, so the site propagator does not rewrite them. This check fails when
// one of them names a different release than project-state.json, so a release that
// was not carried into the docs is caught at build time instead of by a reader.
// Dated statements about an older release ("tested against 8.0.1") are not install
// commands and are not checked.
// Usage: node docs-src/scripts/check-current-pins.mjs
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const siteRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const state = JSON.parse(readFileSync(join(siteRoot, 'project-state.json'), 'utf8')).versions
const contentDir = join(siteRoot, 'docs-src', 'src', 'content', 'docs')
const files = [
  ...readdirSync(contentDir).filter(name => /\.mdx?$/.test(name)).map(name => join(contentDir, name)),
  join(siteRoot, 'llms.txt'),
  join(siteRoot, 'llms-full.txt'),
]

// Each rule names an install command form, or a "current" statement, and the
// project-state.json field it must equal.
const rules = [
  { field: 'sdk', re: /npm install agent-passport-system@(\d+\.\d+\.\d+)/g },
  { field: 'mcp', re: /npm install agent-passport-system-mcp@(\d+\.\d+\.\d+)/g },
  { field: 'mcp', re: /agent-passport-system-mcp (\d+\.\d+\.\d+)\): /g },
  { field: 'mcp', re: /The current release is agent-passport-system-mcp (\d+\.\d+\.\d+)/g },
  { field: 'python', re: /pip install agent-passport-system==(\d+\.\d+\.\d+)/g },
  { field: 'python', re: /Python SDK: agent-passport-system==(\d+\.\d+\.\d+)/g },
  { field: 'rust', re: /cargo add agent-passport-system@(\d+\.\d+\.\d+)/g },
  { field: 'rust', re: /Rust SDK: agent-passport-system (\d+\.\d+\.\d+) on crates\.io/g },
  { field: 'go', re: /go get github\.com\/aeoess\/agent-passport-go@(v\d+\.\d+\.\d+)/g },
]

// Pins that deliberately name an older release, each with its reason. A page listed
// here is a dated snapshot whose programs were tested against that release, so moving
// the pin means rerunning them.
const snapshots = [
  { file: 'docs-src/src/content/docs/compatibility.md', pin: 'npm install agent-passport-system@8.1.1', reason: 'tested snapshot of the older social contract API' },
]

const problems = []
let checked = 0
let skipped = 0
for (const file of files) {
  const text = readFileSync(file, 'utf8')
  for (const { field, re } of rules) {
    for (const match of text.matchAll(re)) {
      checked++
      const relative = file.slice(siteRoot.length + 1)
      if (snapshots.some(entry => entry.file === relative && entry.pin === match[0])) { skipped++; continue }
      if (match[1] !== state[field]) {
        const line = text.slice(0, match.index).split('\n').length
        problems.push(`${relative}:${line}: ${match[0]} but project-state.json ${field} is ${state[field]}`)
      }
    }
  }
}

if (problems.length) {
  console.error(`current install pins: ${problems.length} of ${checked} do not match project-state.json`)
  for (const problem of problems) console.error(`  ${problem}`)
  process.exit(1)
}
console.log(`current install pins: ${checked} checked, ${skipped} listed snapshot(s), all others match project-state.json`)
