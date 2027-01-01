// Version numbers in ordinary text must be current, or be listed with a reason.
//
// check-current-pins.mjs covers install commands. This check covers everything else on the
// docs pages, in the llms files and in .well-known/mcp.json. The current releases come from
// project-state.json, which is the only list of them.
//
// A three part version passes in one of two ways:
//   1. The text just before it names a package ("Python SDK 5.0.3", "agent-passport-go v0.8.0")
//      and it is the current release of that package. A current version of a different package
//      fails here.
//   2. The text names no package, and it is the current release of one of them.
// Any other version has to match an entry in version-exceptions.json. An entry names the exact
// versions it allows and why. An entry, or a version in one, that matches nothing fails too.
//
// What it does not catch: old claims that name no version at all, and a version whose package is
// named only after it or further away than the text just before it.
// Usage: node docs-src/scripts/check-prose-versions.mjs
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const siteRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (/** @type {string} */ file) => readFileSync(join(siteRoot, file), 'utf8')
const state = JSON.parse(read('project-state.json')).versions
const { exceptions } = JSON.parse(read('docs-src/version-exceptions.json'))
/** @type {Record<string, string>} */
const current = { sdk: state.sdk, mcp: state.mcp, python: state.python, rust: state.rust, go: state.go.replace(/^v/, ''), gateway: state.gateway }
const anyCurrent = new Set(Object.values(current))

// A package name that ends right before the version, with at most a few joining characters.
const join_ = '[\\s`*:|)\\]=@^~(,v]{0,6}(?:version |release |is |at )?[`v^~=@]{0,3}$'
/** @type {[string, RegExp][]} */
const labels = [
  ['mcp', new RegExp(`(?:agent-passport-system-mcp|agent-passport-mcp|\\bMCP(?: server| package)?)${join_}`)],
  ['go', new RegExp(`(?:agent-passport-go|\\bGo(?: SDK| module)?)${join_}`)],
  ['python', new RegExp(`(?:agent-passport-system==|\\bPython(?: SDK| package)?|\\bPyPI)${join_}`)],
  ['rust', new RegExp(`(?:agent_passport|\\bRust(?: SDK| crate)?|crates\\.io)${join_}`)],
  ['gateway', new RegExp(`(?:agent-passport-gateway|\\b[Gg]ateway)${join_}`)],
  ['sdk', new RegExp(`(?:\\bTypeScript(?: SDK)?|(?<!Python |Rust |Go )\\bSDK)${join_}`)],
]

const contentDir = 'docs-src/src/content/docs'
const files = [
  ...readdirSync(join(siteRoot, contentDir)).filter(name => /\.mdx?$/.test(name)).map(name => `${contentDir}/${name}`),
  ...readdirSync(join(siteRoot, 'llms')).filter(name => name.endsWith('.txt')).map(name => `llms/${name}`),
  'llms.txt',
  'llms-full.txt',
  '.well-known/mcp.json',
]

const problems = []
/** @type {Map<object, Set<string>>} */
const used = new Map()
let checked = 0
let tied = 0
for (const file of files) {
  let section = ''
  read(file).split('\n').forEach((line, index) => {
    const heading = line.match(/^#{2,4} (.+)$/)
    if (heading) section = heading[1]
    // Draft section numbers and toolchain versions have the same shape and are not our releases.
    const text = line
      .replace(/\bsections? \d+(\.\d+)+((,| and| to) \d+(\.\d+)+)*/gi, '')
      .replace(/\(section \d+(\.\d+)+\)/g, '')
      .replace(/(\bgo ?|\brustc |Node\.js |Python (?=3\.)|"node": ">=)\d+\.\d+\.\d+/g, '')
    for (const match of text.matchAll(/(?<![\d.])(\d+\.\d+\.\d+)(?![\d]|\.\d)/g)) {
      checked++
      const version = match[1]
      const label = labels.find(([, pattern]) => pattern.test(text.slice(0, match.index)))
      if (label) tied++
      if (label ? current[label[0]] === version : anyCurrent.has(version)) continue
      const hits = exceptions.filter((/** @type {any} */ e) => file.endsWith(e.file) && e.versions?.includes(version)
        && (e.section === undefined || section.startsWith(e.section))
        && (e.contains === undefined || line.includes(e.contains)))
      if (hits.length === 0) {
        const why = label ? `is not the current ${label[0]} release (${current[label[0]]})` : 'is not a current release'
        problems.push(`${file}:${index + 1}: ${version} ${why}: ${line.trim().slice(0, 110)}`)
      }
      for (const hit of hits) used.set(hit, (used.get(hit) ?? new Set()).add(version))
    }
  })
}
for (const entry of exceptions) {
  const name = JSON.stringify({ file: entry.file, contains: entry.contains, section: entry.section })
  if (!entry.reason) problems.push(`version-exceptions.json: no reason for ${name}`)
  if (!Array.isArray(entry.versions) || entry.versions.length === 0) problems.push(`version-exceptions.json: no versions for ${name}`)
  for (const version of entry.versions ?? []) {
    if (!used.get(entry)?.has(version)) problems.push(`version-exceptions.json: ${version} matches nothing in ${name}`)
  }
}

if (problems.length) {
  console.error(`versions in text: ${problems.length} problem(s)`)
  for (const problem of problems) console.error(`  ${problem}`)
  process.exit(1)
}
console.log(`versions in text: ${checked} checked, ${tied} against a named package, ${exceptions.length} listed exception(s)`)
