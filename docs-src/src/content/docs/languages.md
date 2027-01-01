---
title: Languages and artifacts
description: Which artifact each SDK release can create, parse and verify, with the time, key, trust and revocation inputs it takes.
---

The four SDKs do not share one feature set. Pick the SDK by the artifact you have to produce or verify. The table describes these releases:

| SDK | Release | Source revision checked |
| --- | --- | --- |
| TypeScript | npm `agent-passport-system` 10.0.5 | `e27ebd1` |
| Python | PyPI `agent-passport-system` 5.0.3 | The published wheel |
| Go | `github.com/aeoess/agent-passport-go` v0.8.0 | `3377c00` |
| Rust | crates.io `agent-passport-system` 0.3.2, library `agent_passport` | `v0.3.2` |

The Go module path is `github.com/aeoess/agent-passport-go`, as `go.mod` declares. The repository now lives under the `agent-passport-system` GitHub organization, and the import path is unchanged.

## Artifact support

| Artifact | TypeScript 10.0.5 | Python 5.0.3 | Go v0.8.0 | Rust 0.3.2 |
| --- | --- | --- | --- | --- |
| `AuthorityDelegationV1` | Issue, sub-issue, parse, verify a chain with explicit `now`, key resolver, root trust and revocation resolver, budget ledger | The same set | None | None |
| `AuthorityRevocationV1` | Issue, verify, record, resolver | The same set | None | None |
| `ReceiptV1` (`aps-receipt-v1`) | Create, verify, strict serialized verify, decision binding check | The same set | Create, verify, strict parse. No decision binding check | Verify only. No decision binding check |
| `aps-mcp-1` authorization | Issue, verify, host middleware | None | None | None |
| Legacy passport | Create, verify, countersign. The clock is optional and defaults to the system time | Create, verify. Expiry is checked against the system clock only | Create, verify, countersign. An empty `Now` skips the expiry check | Verify only. `evaluation_time` is required |
| Legacy `Delegation` | Create, sub-delegate, verify one record against the system clock. `validateChain` and `revokeDelegation` throw | Create, sub-delegate, verify one record against the system clock and the record's own `revoked` flag | Create, sub-delegate, verify one record with `VerifyDelegationAt(now)`, which refuses records from TypeScript, see [below](#behavior-that-differs). `VerifyDelegationChain` checks narrowing only | Verify only: a chain with trust roots, signatures, time window, narrowing and a revocation resolver |
| Legacy camelCase `ActionReceipt` | Create, verify | Create, verify | The type and its hash. No exported verifier | None |
| Canonicalization | Legacy `canonicalize` and RFC 8785 `canonicalizeJCS` | Legacy and JCS, and a strict I-JSON parser | JCS only. Legacy records are signed over JCS | Legacy and JCS, and a strict I-JSON parser |

Go also has a separate composition chain format (links with `delegator`, `delegatee` and `scope`) that `VerifyChainAuthorization` checks against trusted roots, scope narrowing and a revocation resolver. It is not the camelCase legacy `Delegation`.

How the table was established, on 1 January 2027:

- **TypeScript.** Each named function was checked as a root export of the published 10.0.5 package. The programs on [Quickstart](/docs/quickstart/), [Authority and revocation](/docs/authority/), [MCP server](/docs/mcp-server/) and [Compatibility](/docs/compatibility/) run on that release.
- **Python.** The named functions were checked in the published 5.0.3 wheel. The [Install](/docs/install/#python) recipe issues, verifies, reserves and revokes with that release.
- **Go and Rust.** The exported API was read at the revisions above. The suites passed in this run (`go vet` and `go test` on the published v0.8.0 files with go1.26.3, `cargo test` with 156 tests passing).
- **Across languages.** TypeScript 10.0.5 signed the records, and the other three checked each one together with a copy that had one field changed. The result is below.

## One run across languages

"Accepts" means the verifier accepted the original and refused the changed copy. A dash means the SDK has no verifier for that record.

| Signed by TypeScript 10.0.5 | Python 5.0.3 | Go v0.8.0 | Rust 0.3.2 |
| --- | --- | --- | --- |
| `AuthorityDelegationV1` | Accepts | - | - |
| `AuthorityRevocationV1` | Accepts | - | - |
| `ReceiptV1`, decision and result | Accepts | Accepts | Accepts |
| Decision receipt with its decision evidence | Accepts | - | - |
| Legacy passport with a trusted issuer | Accepts | Accepts | Accepts |
| Legacy `Delegation` | Accepts | **Refuses the original** | Accepts |
| Legacy camelCase `ActionReceipt` | Accepts | - | - |

This is one record of each kind, in one direction, run by the author of all four SDKs. It is not an independent check, and it doesn't show that every record of these kinds verifies. The programs are in [`docs-src/examples/languages/`](https://github.com/agent-passport-system/aps-web/tree/main/docs-src/examples/languages).

## Behavior that differs

- Go's `VerifyDelegationAt` refuses a legacy `Delegation` made by the TypeScript SDK with `invalid signature`. TypeScript signs a `spentAmount` member that Go's `Delegation` type doesn't have, so Go recomputes the signature without it. `VerifyDelegationRaw` accepts the same record, but it checks the signature only, not the time window or depth.
- Go signs legacy passports and delegations over JCS. TypeScript signs them over the legacy canonicalizer, which drops object members whose value is `null`. The two produce the same bytes only for a record with no `null` members. This comes from the source.
- Rust `verify_chain_authorization` never authorizes. Without a revocation resolver it ends in `RevocationIndeterminate`. Use `verify_chain_authorization_with_revocation`. Go `VerifyChainAuthorization` with no resolver returns `REVOCATION_INDETERMINATE`.
- Go treats an empty `Now` differently by artifact. A composition chain falls back to the system clock, and a passport skips its expiry check.
- Budget ledgers. From TypeScript 9.0.0 and Python 5.0.0 the ledger reserves only against a handle issued by its own configured verifier, which checks the chain, including revocation, when it verifies, and checks time again when it reserves. An earlier run with Python 5.0.0 used two timelines with separate clocks and separate ledgers that share no accounting state. Revocation: the chain was verified and spend reserved at 10:00, and a raw record list was refused with `AUTHORITY_UNVERIFIED`. A revocation was recorded at 10:20. At 10:21 a new verification issued no handle (`REVOKED`), and the handle verified at 10:00 still reserved, because a handle records one verification and the ledger has no maximum age. Freshness: on a ledger with `max_verification_age_ms` of 60 seconds, a handle verified at 10:00 reserved at 10:00 and at 10:00:30 and was refused with `AUTHORITY_STALE` at 10:25. Verify current authority again before dispatch.
- The revocation resolvers answer from what the store holds now, not from the verification time, so they are current resolvers, not historical ones. As a separate observation in the Python run, after the 10:20 revocation was recorded, a chain checked with `now` set to 10:10 returned `REVOKED`.

## Runtime requirements

| SDK | From the manifest | Smoke check |
| --- | --- | --- |
| TypeScript | `"node": ">=18.0.0"`, ES modules | Run on Node.js 24.11.1, see [Install](/docs/install/#typescript) |
| Python | `requires-python = ">=3.10"` | Run on Python 3.14.6, see [Install](/docs/install/#python) |
| Go | `go 1.25.0` | Installed with `go get` and run on go1.25.0 and go1.26.3, see [Install](/docs/install/#go) |
| Rust | `edition = "2021"`, no `rust-version` field | Installed with `cargo add` and run on rustc 1.100.1 |

The Rust crate declares no minimum compiler version, so none is given here. The minimum versions for Node.js and Python were not run.

## Language READMEs

Some README statements in the published packages differ from these releases:

- The README in the 0.3.2 crate says the seven facet record does not exist in any language yet. TypeScript and Python both issue and verify it.
- The same README calls the crate the matching verifier for TypeScript, Python and Go output. It does not verify `AuthorityDelegationV1`, `AuthorityRevocationV1`, `aps-mcp-1` authorizations or the camelCase `ActionReceipt`.
- It also says low-order Ed25519 keys are accepted. The crate verifies with `verify_strict`, and its admissibility tests reject small-order keys and `R` values. Go rejects them in `VerifyEd25519`.

Where a README and this page disagree, the source at the revision above decides.
