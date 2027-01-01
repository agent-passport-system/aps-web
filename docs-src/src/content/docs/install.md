---
title: Install
description: Install commands, runtime requirements and a smoke check for the TypeScript, Python, Rust and Go SDKs and the MCP server.
---

| Package | Version | Runtime (from the package manifest) | Install |
| --- | --- | --- | --- |
| [TypeScript SDK on npm](https://www.npmjs.com/package/agent-passport-system) | 10.0.5 | Node.js 18 or later, ES modules only | `npm install agent-passport-system@10.0.5` |
| [Python SDK on PyPI](https://pypi.org/project/agent-passport-system/) | 5.0.3 | Python 3.10 or later | `pip install agent-passport-system==5.0.3` |
| [Rust SDK on crates.io](https://crates.io/crates/agent-passport-system) | 0.3.2 | No minimum compiler version is declared | `cargo add agent-passport-system@0.3.2` |
| [Go SDK on pkg.go.dev](https://pkg.go.dev/github.com/aeoess/agent-passport-go) | v0.8.0 | Go 1.25 or later | `go get github.com/aeoess/agent-passport-go@v0.8.0` |
| [MCP server on npm](https://www.npmjs.com/package/agent-passport-system-mcp) | 8.1.4 | Node.js 20 or later | `npm install agent-passport-system-mcp@8.1.4` |

The four SDKs do different jobs. TypeScript and Python issue and verify the current `AuthorityDelegationV1` record and its revocation record. The Rust crate only verifies, it creates no artifacts. The Go module signs and verifies its own chain shape. Check that the SDK you pick can produce or verify the artifact your peer sends before you build on it. [Languages and artifacts](/docs/languages/) has the table by artifact and operation.

## TypeScript

```bash
npm install agent-passport-system@10.0.5
```

The package is ES modules only. Your project needs `"type": "module"` in its `package.json`, or `.mjs` files. A CommonJS `require('agent-passport-system')` fails with `ERR_PACKAGE_PATH_NOT_EXPORTED`.

Smoke check, saved as `smoke.mjs` in the project root:

```js
import { readFileSync } from 'node:fs'
import { issueAuthorityDelegation } from 'agent-passport-system'
const pkg = JSON.parse(readFileSync('node_modules/agent-passport-system/package.json', 'utf8'))
console.log(pkg.version, typeof issueAuthorityDelegation)
```

```text
$ node smoke.mjs
10.0.5 function
```

### Upgrading to 10.0.0

10.0.0 changes how approvals are signed and checked. The grants, receipts and revocation records in these docs work the same way.

If your code uses approval policies, change it before you upgrade:

- `createApprovalRequest`, `addApprovalSignature` and `evaluateApprovalRequest` take the policy and the complete action. The arguments of earlier releases don't work.
- `ApprovalPolicy` has a required `revision`.
- Approval signatures made in the earlier format aren't counted, so collect them again.
- One key counts once in a policy, even if it is listed in several classes.

Review approval decisions made with an earlier release, because it could report an approval that nobody authorized had given.

The [migration guide](https://github.com/agent-passport-system/agent-passport-system/blob/main/MIGRATION.md) has the details.

Releases from 1.27.0 are affected by an advisory about forged approval signatures, [GHSA-4hxq-6845-p996](https://github.com/agent-passport-system/agent-passport-system/security/advisories/GHSA-4hxq-6845-p996). If you can't move to 10.x yet, use 9.0.11, 8.2.10, 7.3.1 or 6.1.1, which contain that fix. They don't contain the new signature format, which is the subject of [GHSA-v4g3-p4r6-m6vq](https://github.com/agent-passport-system/agent-passport-system/security/advisories/GHSA-v4g3-p4r6-m6vq).

### Upgrading to 10.0.1

10.0.1 fixes five checks that could accept statements from parties the application never chose to trust. The same fixes are in 9.0.8, 8.2.7, 7.2.3 and 6.0.3. Some of them need one more input from you, because only your application knows whom it trusts. Each advisory says what to pass:

- [GHSA-26f9-4mg8-xw2x](https://github.com/agent-passport-system/agent-passport-system/security/advisories/GHSA-26f9-4mg8-xw2x) for `validateTaskUnit`
- [GHSA-9m29-9mx4-vw6p](https://github.com/agent-passport-system/agent-passport-system/security/advisories/GHSA-9m29-9mx4-vw6p) for `evaluateWitnessConsensus`
- [GHSA-9r33-2qqv-7q95](https://github.com/agent-passport-system/agent-passport-system/security/advisories/GHSA-9r33-2qqv-7q95) for how `loadGovernanceArtifact` counts approvals
- [GHSA-gf54-c3v5-m6m2](https://github.com/agent-passport-system/agent-passport-system/security/advisories/GHSA-gf54-c3v5-m6m2) for `checkDataFlow`
- [GHSA-3cr5-8cv9-94p6](https://github.com/agent-passport-system/agent-passport-system/security/advisories/GHSA-3cr5-8cv9-94p6) for `verifyAgentIdentity` and `verifyAgentIdentitySync`

`verifyReceiptContext` also reports which of its checks ran. See [Receipts](/docs/receipts/#check-the-coverage-not-only-valid).

### Upgrading to 10.0.2

10.0.2 changes how governance rules are approved and loaded. The same change is in 9.0.9, 8.2.8, 7.2.4 and 6.0.4. It matters only if your code calls `loadGovernanceArtifact` or `approveArtifact`, and it breaks some of those calls on purpose:

- A change that needs approvals no longer loads through `loadGovernanceArtifact`. Use `authorizeGovernanceTransition`.
- Approvals made with `approveArtifact` don't count for a change any more, so collect them again.
- Pass `null` for the rules in force when you load the first ones.

Installing the release is only the first step. Your application also has to store the current rules and write a change only if nothing moved in between. The [guide](https://github.com/agent-passport-system/agent-passport-system/blob/main/docs/governance/transitions.md) has an example.

The advisories are [GHSA-9f42-33h3-4wgq](https://github.com/agent-passport-system/agent-passport-system/security/advisories/GHSA-9f42-33h3-4wgq) and [GHSA-h84c-8qgv-3wh7](https://github.com/agent-passport-system/agent-passport-system/security/advisories/GHSA-h84c-8qgv-3wh7).

### Upgrading to 10.0.3

10.0.3 fixes how the x402 payment rail records a settlement whose result isn't known. The same change is in 9.0.10, 8.2.9, 7.3.0 and 6.1.0. If you don't use the x402 rail, moving from the previous release of your line needs no code changes, unless your TypeScript code switches over every `InvoiceStatus`. Older versions can need more changes, which the sections above and `MIGRATION.md` describe.

**1. Handle all four outcomes.** Read `outcome.settlement` after `submitPayment`. `!outcome.settled` is also true when the payment may have settled, so don't read it as a failure.

| `outcome.settlement` | What it means | What to do |
| --- | --- | --- |
| `settled` | The facilitator confirmed the payment | Record the payment |
| `refused` | The facilitator answered that it didn't settle | Treat it as a failure |
| `unknown` | The payment may or may not have settled | Do not fulfill the order or request another payment until the settlement outcome is confirmed. Then pass the result to `resolveSettlement`, or configure a `settlementResolver` |
| `not_attempted` | Verification failed | Treat it as a failure |

An answer that says the settlement didn't succeed but names a transaction, or gives the reason `settlement_pending`, now returns `unknown`. Affected releases returned `refused` or recorded a failure.

**2. Check your failed invoices before you ask for payment again.** Upgrading doesn't correct records that an earlier release wrote. Compare failed x402 invoices with your facilitator's records or the chain.

**3. Coming from a version before 8.2.0, including a move to the current 7.x or 6.x release.** Your code may need changes to compile:

- A TypeScript switch over every `InvoiceStatus` needs a case for `settlement_unknown`.
- Code that builds an `X402SubmitOutcome`, for example in a test, needs the `settlement` field.

The 7.x and 6.x releases keep invoices in memory only, so an unresolved settlement is lost on restart. Keep your own record of it. 8.2.0 and later can store attempts.

`MIGRATION.md` in each package has the full instructions. The advisories are [GHSA-49x7-34qf-6982](https://github.com/agent-passport-system/agent-passport-system/security/advisories/GHSA-49x7-34qf-6982) and [GHSA-q26c-4xvj-6x5q](https://github.com/agent-passport-system/agent-passport-system/security/advisories/GHSA-q26c-4xvj-6x5q). The second concerns overlapping submissions and is fixed in 8.2.0 and later, 7.3.0 and 6.1.0.

### Upgrading to 10.0.4

Use 10.0.4 or later, or 9.0.11, 8.2.10, 7.3.1 or 6.1.1 on an older major version. The change matters if your code calls `reserveSpend` on a storage backend.

Spend reservations now remain counted until your application commits or releases them. Applications that relied on automatic expiration must handle each reservation explicitly:

- Commit confirmed spending with `commitSpend`.
- Call `releaseSpend` only when you know that the action did not consume the reserved amount and cannot consume it later.
- If the outcome is uncertain, for example after a timeout, keep the reservation until it can be reconciled. Its amount stays counted.

A reservation that is never ended blocks its capacity. The in-memory backend loses its records when the process restarts.

Upgrading doesn't restore spend that an earlier release did not record. If `commitSpend` returned `false`, compare your records with the payments that were made.

7.3.1 and 6.1.1 also change how transactions and stored records behave. `MIGRATION.md` in each package has the full instructions. The advisory is [GHSA-jrh2-4gv2-77j2](https://github.com/agent-passport-system/agent-passport-system/security/advisories/GHSA-jrh2-4gv2-77j2).

### Upgrading to TypeScript 10.0.5 and Python 5.0.3

This update affects applications that verify Cycles permit receipts against their evidence envelopes.

Both SDKs now check that the reservation was not a dry run and that its decision matches the permit's decision.

When you supply an evidence envelope, verification fails if any of the following conditions apply.

- The reservation request is missing or is not an object.
- `dry_run` is present but is not a boolean.
- `dry_run` is `true`.
- The reservation decision is missing, empty or not a string.
- The reservation decision differs from the permit's decision.

An otherwise valid request may omit `dry_run`.

**If the TypeScript SDK fetches the evidence for you**, `verifyCyclesPermitReceiptWithEvidence` reports receipt verification and evidence correspondence separately. A receipt can return `verify.valid: true` even when the reservation does not match it.

Check that `correspondence.status` is `matched` before relying on the reservation. Evaluate the envelope signer's authority separately.

These checks do not compare the reserved amount, action or server identity. Denial receipts remain outside the correspondence check.

For the complete list of changes and reason codes, see the [TypeScript migration guide](https://github.com/agent-passport-system/agent-passport-system/blob/b219e736410e86c70415d970ec6a92fdecf944d6/MIGRATION.md) and [Python migration guide](https://github.com/agent-passport-system/agent-passport-python/blob/d9fba2f472ad9c3e9594faa7f12f120386b656b3/MIGRATION.md).

### Package name and binary name

The npm package is `agent-passport-system`. The command line tool it installs is called `agent-passport`. Inside a project that has the package installed, `npx agent-passport <command>` runs it. In a directory without the package, `npx agent-passport` asks npm for a different package named `agent-passport`. Name the package explicitly instead:

```bash
npm exec --package=agent-passport-system@10.0.5 -- agent-passport help
```

See the [CLI reference](/docs/cli/).

### Two import paths

The npm package has two entry points. The root import, `agent-passport-system`, carries the full released surface, including the released authority, revocation and receipt functions. `agent-passport-system/core` is a curated set of 25 older functions built around the compatibility `Delegation` format. Three of them, `commercePreflight`, `revokeDelegation` and `cascadeRevoke`, throw a migration error in 10.0.5. New integrations import from the root.

## Python

```bash
pip install agent-passport-system==5.0.3
```

The distribution is `agent-passport-system` and the import is `agent_passport`. Smoke check:

```python
import importlib.metadata
from agent_passport.v2.authority_delegation import issue_authority_delegation
print(importlib.metadata.version("agent-passport-system"), callable(issue_authority_delegation))
```

```text
5.0.3 True
```

Key pairs from `generate_key_pair()` use the keys `publicKey` and `privateKey`. The current authority record lives in `agent_passport.v2.authority_delegation`. The older `create_delegation` and `verify_delegation` produce the pre-draft compatibility format. This recipe issues a grant, verifies it with an explicit clock, key resolver, root trust policy and revocation resolver, reserves spend through a verifier bound to the budget ledger, then revokes the grant. After the revocation the verifier issues no handle, so nothing can be reserved:

```python
from agent_passport import (
    AuthorityVerifierConfig, InMemoryAuthorityBudgetLedger, create_authority_chain_verifier,
    generate_key_pair, verify_authority_chain_for_budget,
)
from agent_passport.v2.authority_delegation import issue_authority_delegation, verify_authority_delegation
from agent_passport.v2.authority_revocation import (
    InMemoryAuthorityRevocationStore, create_authority_revocation_resolver,
    issue_authority_revocation, record_authority_revocation,
)

principal = generate_key_pair()
PRINCIPAL, PRINCIPAL_VM = "did:example:principal", "did:example:principal#key-1"

grant = issue_authority_delegation({
    "record_type": "aps:authority-delegation:v1", "version": "1.0", "parent_delegation_id": None,
    "issuer": PRINCIPAL, "subject": "did:example:agent", "verification_method": PRINCIPAL_VM,
    "issued_at": "2026-10-28T09:00:00.000Z", "nonce": "00000000000000000000000000000001",
    "authority": {
        "scope": {"profile": "aps-hierarchical-v1", "grants": ["notes:read:*"]},
        "spend": {"mode": "bounded", "unit": "example:credit", "per_action": "5", "cumulative": "10"},
        "depth": {"remaining": 0},
        "time": {"not_before": "2026-10-28T09:00:00.000Z", "not_after": "2026-10-28T17:00:00.000Z"},
        "reputation": {"profile": "aps-score-0-100-v1", "ceiling": 100},
        "values": {"profile": "aps-values-identifiers-v1", "required": []},
        "reversibility": {"profile": "aps-tci-v1", "ceiling": "compensable"},
    },
}, principal["privateKey"])

def resolve_key(issuer, verification_method, issued_at):
    if issuer == PRINCIPAL and verification_method == PRINCIPAL_VM:
        return principal["publicKey"]
    return {"outcome": "not_found"}

store = InMemoryAuthorityRevocationStore()
store.track(grant["delegation_id"])
resolve_revocation = create_authority_revocation_resolver(store, resolve_verification_key=resolve_key)

def check(now):
    r = verify_authority_delegation(grant, now=now, resolve_verification_key=resolve_key,
        trust_root=lambda root: root["issuer"] == PRINCIPAL, resolve_revocation=resolve_revocation)
    return r.state, [f.code for f in r.failures]

print("check at 10:00", check("2026-10-28T10:00:00.000Z"))
print("check at 18:00", check("2026-10-28T18:00:00.000Z"))
# Budget reservations take a handle from the ledger's own verifier.
def reserve(now, action_ref):
    verifier = create_authority_chain_verifier(AuthorityVerifierConfig(
        "example-policy", "in-memory", lambda: now, resolve_key,
        lambda root: root["issuer"] == PRINCIPAL, resolve_revocation))
    checked = verify_authority_chain_for_budget([grant], verifier)
    if not checked.ok:
        return "no handle", [f.code for f in checked.result.failures]
    ledger = InMemoryAuthorityBudgetLedger(verifier, now=lambda: now)
    return ledger.reserve(checked.chain, action_ref, "example:credit", "5").code

print("reserve at 10:00", reserve("2026-10-28T10:00:00.000Z", "a" * 64))
revocation = issue_authority_revocation(grant, now="2026-10-28T10:05:00.000Z", revoker=PRINCIPAL,
    verification_method=PRINCIPAL_VM, reason_code="task_complete",
    nonce="000000000000000000000000000000aa", private_key=principal["privateKey"])
recorded = record_authority_revocation(store, grant, revocation, resolve_verification_key=resolve_key)
print("revocation recorded", recorded.recorded, recorded.verification.state)
print("check at 10:10", check("2026-10-28T10:10:00.000Z"))
print("reserve at 10:10", reserve("2026-10-28T10:10:00.000Z", "b" * 64))
```

```text
check at 10:00 ('valid', [])
check at 18:00 ('invalid', ['EXPIRED'])
reserve at 10:00 RESERVED
revocation recorded True valid
check at 10:10 ('invalid', ['REVOKED'])
reserve at 10:10 ('no handle', ['REVOKED'])
```

The revocation store here lives in process memory. A store that has never tracked a delegation answers unknown, and the verifier then returns `indeterminate`, never `valid`.

A verified handle records one verification. A handle obtained before a revocation still reserves until its validity window ends, unless the ledger is given `max_verification_age_ms`, so verify current authority again before dispatch. [Languages and artifacts](/docs/languages/) shows the run.

More modules are described in the [Python SDK README](https://github.com/agent-passport-system/agent-passport-python/blob/main/README.md). If its quick start still calls `create_passport(agent_id=..., public_key=...)`, that example fails on 5.0.3 with `TypeError: create_passport() got an unexpected keyword argument 'public_key'`. Use the recipe above.

## Rust

```bash
cargo add agent-passport-system@0.3.2
```

The library crate is `agent_passport`. It verifies artifacts and creates none. For this page the command was run in a new binary crate, which then built and called into `agent_passport::delegation` on rustc 1.100.1.

## Go

Go has no registry publish step. The module is fetched by its declared module path, which stays `github.com/aeoess/agent-passport-go` even though the repository now lives under another GitHub organization:

```bash
go get github.com/aeoess/agent-passport-go@v0.8.0
```

For this page the command was run in new modules with an empty module cache, on go1.25.0 and go1.26.3. The module came from the public Go proxy. In both, a small program that imports `actionref` and calls `CanonicalizeScopes` built and ran.

v0.8.0 raises the minimum Go version from 1.22 to 1.25 and updates two dependencies with published security advisories. No exported functions or types changed. See the [release notes](https://github.com/agent-passport-system/agent-passport-go/releases/tag/v0.8.0).

## MCP server

The local server runs over stdio on your machine:

```bash
npm install agent-passport-system-mcp@8.1.4
npx agent-passport-system-mcp setup
```

For this page 8.1.4 was installed on Node.js 24.11.1 and started over stdio with a temporary home directory. It answered `initialize` as `agent-passport-mcp` 8.1.4 and listed 154 tools. `setup` itself was not run. `setup` writes an `agent-passport` entry into the Claude Desktop and Cursor configuration files in your home directory. Restart the client afterwards. See [MCP server](/docs/mcp-server/) for manual configuration and for what the server reads, writes and contacts.

### Hosted endpoint

`setup --remote` writes the hosted endpoint `https://mcp.aeoess.com/sse` into the client configuration instead. The [remote server README](https://github.com/agent-passport-system/agent-passport-remote-mcp/blob/b0cfb7f055fa9e6f65c18c51fb121ff1b326bbc7/README.md) at commit `b0cfb7f` says the hosted endpoint is temporarily restricted and anonymous connections return HTTP 401, while self-hosting is unaffected. Use the local server.
