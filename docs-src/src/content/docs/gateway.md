---
title: The gateway
description: What the open source gateway evaluates and signs, what it leaves to the deployment, and how to build and run it.
---

The SDK gives you the primitives. The open source gateway runs them as an authenticated HTTP service: a caller submits a requested action, and the gateway returns a permit or deny decision against the presented delegation, revocation state and configured policy.

A decision is only a gate when the gateway, or code that obeys its decision, is the only path to the resource. The gateway refuses nothing that never reaches it. An agent that holds its own credentials for the resource can bypass it. Keeping resource credentials behind the boundary is part of the deployment.

This page describes the gateway you run yourself. It requires no hosted APS account.

:::caution[Run 0.5.3 or later]
Version 0.4.1, which this page described before, is affected by published security advisories, and so is every release before 0.5.3. Two of the fixes in 0.5.3 change what an integration has to do:

- A runtime key can no longer change the enforcement mode ([GHSA-927v-pr99-f6w3](https://github.com/agent-passport-system/agent-passport-gateway/security/advisories/GHSA-927v-pr99-f6w3)).
- A runtime key can no longer replace an agent's signing key ([GHSA-4p2j-hph3-vwrq](https://github.com/agent-passport-system/agent-passport-gateway/security/advisories/GHSA-4p2j-hph3-vwrq)).

The [advisory list](https://github.com/agent-passport-system/agent-passport-gateway/security/advisories) has the rest. Read the upgrade notes in the [changelog](https://github.com/agent-passport-system/agent-passport-gateway/blob/v0.5.3/CHANGELOG.md) before you move an existing deployment.

These notes cover the advisories published so far. They are not a security review of the release, so do your own before you use it in production.
:::

## Integration contract in 0.5.3

Everything in this section describes release [`v0.5.3`](https://github.com/agent-passport-system/agent-passport-gateway/tree/v0.5.3), commit `89f4421`. The responses are from one run of [`drive.mjs`](https://github.com/agent-passport-system/aps-web/blob/main/docs-src/examples/gateway-contract/drive.mjs) against a local build of that release with a fresh SQLite database, on 1 January 2027. Identifiers and timestamps change on every run. The full output is in `run-output.txt` beside the script.

The gateway's lockfile resolves `agent-passport-system` 3.3.1, an older release line than the 10.0.5 these docs teach. Its delegations are rows in its own database, and the current `AuthorityDelegationV1` record is not among the formats it reads.

### Authentication and tenant bootstrap

The `/api/v1` routes used on this page need an API key. Without one, `POST /api/v1/evaluate` answers HTTP 401:

```json
{
  "error": "Missing API key. Use: Authorization: Bearer aps_live_..."
}
```

`POST /auth/email/signup` with `{"name": ..., "email": ..., "password": ...}` creates a tenant on the free plan and returns its `api_key` once. This is a runtime key. Send it as `Authorization: Bearer <api_key>`. `POST /api/v1/signup` creates a tenant without a password, and a tenant without one cannot issue the admin key described below.

The free plan allows three active agents and 1,000 evaluations a month, on a gateway you run yourself too. Past the limits, 0.5.3 answers HTTP 403 for a new agent and HTTP 429 for an evaluation. The release has no route or setting that raises them, because only its Stripe integration changes a tenant's plan. Plan for this before you put real traffic on it.

There are two kinds of key, and a tenant needs both:

| Key | How you get it | What it is for |
| --- | --- | --- |
| Runtime key | Returned at signup | Registering agents, granting delegations, evaluating requests |
| `tenant_admin` key | `POST /auth/tenant-admin/issue` with the account's email and password. It expires after 15 minutes | Changing the enforcement mode, managing approvers, emergency key rotation |

In the run, `/evaluate` refused the `tenant_admin` key with HTTP 403 and `tenant_admin_scope`. Keep the account password away from the agents and services that hold the runtime key.

The operator role is separate from both. A tenant whose email matches `GATEWAY_OPERATOR_EMAIL` is given the `admin` role by a migration that runs at startup, so the run restarts the gateway once after signup.

The gateway signs deny receipts with its own Ed25519 key. It generates that key on first start and stores the private key as hex in the `gateway_identity` table of its database. The public key is served at `/.well-known/jwks.json` with `kid` `gateway-v1`.

### Agents, roots and delegations

`POST /api/v1/agents` registers an `agent_id` with a `public_key`. An `agent_id` cannot be registered twice in a tenant. Only a designated root may grant authority that does not narrow an existing delegation. Before the designation, a grant is refused:

```json
{
  "error": "Delegation rejected: the parent has no inbound delegation and is not a designated root. Only a designated root (agents.is_root=1) may grant a fresh-budget delegation."
}
```

`POST /api/v1/root-designations` with `{"agent_id": "docs-principal"}` requires the operator's `admin` role. Then `POST /api/v1/delegations` with

```json
{
  "parent_agent_id": "docs-principal",
  "child_agent_id": "docs-agent",
  "scope": [
    "notes:read"
  ],
  "spend_limit": 10,
  "max_depth": 1
}
```

returns `{"id": ..., "status": "active"}`. Any holder of the tenant's runtime key can register agents and grant delegations. The gateway does not ask the principal or the agent to sign the delegation or the evaluation request. The registered public keys are not used on these routes.

### Evaluate

`POST /api/v1/evaluate` takes `agent_id`, `action_type` and `scope_required`, and optionally `action_target`, `estimated_cost`, `action_args`, `workflow_id`, `risk_tier` and freshness evidence under `freshness`. The response for an action inside the delegation:

```json
{
  "evaluation_id": "c9ab772d-a48c-4930-aed3-da34cf37679f",
  "admission_digest": "33e29671e404c89113ef3ff3cdcf966a763e076f2cc7fe30bacf60ae0f8e52b2",
  "verdict": "permit",
  "reason": "Permitted: scope \"notes:read\" authorized",
  "recovery": null,
  "freshness": {
    "risk_tier": 0,
    "outcome": "allow",
    "fresh": null,
    "observed_age_seconds": null,
    "reason_code": "freshness_tier0_no_evidence",
    "revocation_mode": "on-accept"
  },
  "duration_ms": 1,
  "agent_id": "docs-agent",
  "action": {
    "type": "read:note",
    "target": "project-x",
    "scope_required": "notes:read"
  },
  "mode": "observe",
  "mode_source": "default",
  "effective_verdict": "permit",
  "enforced": false,
  "mode_effect": "permit",
  "would_have_been_denied": false,
  "risk": "low"
}
```

Two fields decide what the caller does:

- `verdict` is the policy result. `effective_verdict` is what the mode lets through. A new tenant runs in `observe` mode, and in `observe` an out of scope request comes back with `"verdict": "deny"` and `"effective_verdict": "permit"`, `"would_have_been_denied": true`. To have such a request refused, set the mode to `enforce`, as described below. After that the same request returned `"effective_verdict": "deny"`, `"enforced": true`, `"mode_effect": "block"`. In `emergency` mode a high risk permit is blocked as well.
- The freshness tier comes from the part of `action_type` before the first colon. `read:note` is tier 0. An unrecognized class is tier 2, which denies when no freshness evidence is supplied. An `action_type` of `notes.read` has no colon, so it is unrecognized, and without freshness evidence it is denied with `freshness_tier2_no_evidence` even inside the delegation.

- `admission_digest` identifies the admission decision record that the gateway stored for this request. `GET /api/v1/admission-decisions/:evaluationId` returns the record and whether it still matches its digest. The digest shows a changed record. It doesn't show who wrote it.

Some refusals hold in every mode, `observe` included, for example when the acting agent is suspended or its entity status can't be established.

### Turn on enforcement

A new tenant starts in `observe`, which blocks almost nothing. Move to `enforce` with a `tenant_admin` key. In the run, the runtime key was refused:

```json
{
  "error": "Changing an enforcement mode requires a tenant_admin key. Runtime keys can read the mode but not change it.",
  "code": "tenant_admin_required"
}
```

The same request with the `tenant_admin` key returned `"ok": true` and `"mode": "enforce"`. The other modes are `warn`, `approval`, which holds high risk violations for a person, and `emergency`, which also blocks high risk requests the policy would permit.

The tenant mode is a minimum. A request that names a `workflow_id` can be held to a stricter mode, never a looser one. If the mode configuration can't be read, the gateway blocks the request.

### What the route signs

Each evaluation stores an evaluation receipt with a SHA-256 `receipt_hash`. `GET /api/v1/receipts/recent` returned these three for the run, fields shortened:

```text
{"verdict":"permit","event_type":"authorization_permit","reason_code":null,"delegation_id":"set","receipt_hash":"set","gateway_signature":null}
{"verdict":"deny","event_type":"authorization_deny","reason_code":"Denied: Scope \"notes:write\" not in [notes:read]","delegation_id":"set","receipt_hash":"set","gateway_signature":"3-part JWS"}
{"verdict":"deny","event_type":"authorization_deny","reason_code":"Denied: Scope \"notes:write\" not in [notes:read]","delegation_id":"set","receipt_hash":"set","gateway_signature":"3-part JWS"}
```

The permit receipt has no signature. Each deny receipt carries a compact JWS. The run checked one against the published key:

```text
header: {"alg":"EdDSA","kid":"gateway-v1","typ":"JWT"}
payload keys: action_type,agent_id,decision_stage,delegation_id,evaluation_id,event_type,policy_hash,reason_code,receipt_hash,schema_version,scope_requested_json,tenant_id,verdict
payload receipt_hash equals stored receipt_hash: true
signature verifies under jwks.json key gateway-v1: true
```

In the source, a signing failure is caught and the receipt is stored without a signature. A deny receipt records that the gateway refused an evaluation. A permit receipt is only the gateway's own database row, and neither shows what happened at the resource.

### Dispatch placement

The evaluate route returns a decision and calls no resource. The caller's dispatcher reads `effective_verdict` and runs the action only on `permit`. The gateway refuses nothing that never reaches it. Replay protection for the action is also the dispatcher's job. The request has no nonce or action reference, and the two identical out of scope requests in the run produced two evaluations.

Other routes may produce different evidence. Check the route you call.

## Agent Passport Gateway

The source is at [agent-passport-system/agent-passport-gateway](https://github.com/agent-passport-system/agent-passport-gateway). Check out the release:

```sh
git clone --branch v0.5.3 https://github.com/agent-passport-system/agent-passport-gateway
```

Agent Passport Gateway is a runtime enforcement service for the Agent Passport System (APS). It evaluates requested actions against the presented delegation chain, revocation state and configured policy, then returns a permit or deny decision.

Callers can register agents, issue delegations that narrow scope, spend limit and delegation depth from parent to child, then submit actions for evaluation. The gateway returns a permit or deny decision and can issue signed APS evidence for it.

It uses the Agent Passport System SDK for canonicalization, signature verification and delegation types.

### Requirements

- Node.js 18 or later
- npm

### Install

```sh
npm ci
```

### Configure

```sh
cp .env.example .env
```

Edit `.env` to set `DB_PATH`, which points at `/data/gateway.db` in the example file, and any optional integrations such as Stripe or the Nano payment rail. Only `PORT` and `DB_PATH` are required to run the gateway locally with SQLite.

`GATEWAY_OPERATOR_EMAIL` identifies the tenant that should receive the `admin` role and access to `/api/v1/admin/*`. It is unset by default, so a fresh deployment elevates nobody by email until you configure it.

`GATEWAY_OPERATOR_EMAIL_ALIASES` is an optional comma separated list of additional verified email addresses that should resolve to the same operator tenant.

These settings are used for operator reconciliation. They are not a revocation mechanism. Unsetting `GATEWAY_OPERATOR_EMAIL` later does not remove the `admin` role from a tenant that already has it.

### Build

```sh
npm run build
```

Compiles TypeScript with `tsc` and copies the regulated action runtime assets into `dist/`.

### Run

```sh
npm run dev
```

Runs the server directly from TypeScript source with `tsx`, listening on the `PORT` from `.env` (default `3200`). `GET /healthz` returns the health check, for example `{"status":"ok","service":"aeoess-gateway","version":"0.5.3"}`.

To run the compiled build:

```sh
npm start
```

### Type check

```sh
npx tsc --noEmit
```

### Test

```sh
npm test
```

Runs the suite with the Node.js test runner.

Install with `npm ci --include=dev`. If your shell sets `NODE_ENV=production`, npm skips devDependencies and tests that need them, such as `test/trust-profile-jws.test.ts`, fail to import.

For this page the install, build and type check commands were run on `v0.5.3` with Node.js 24, and each exited 0. The compiled server was started by `drive.mjs`. `npm test` on `v0.5.3` fails 10 tests from 1 January 2027, because their test data ends with 2026. The fix is on `main` at commit `670a2b9`, where the suite passes. The container build and the `deploy/` variants were not run.

### Container build

A `Dockerfile` is included for container builds using `node:22-slim`, with `better-sqlite3` compiled at build time.

The `deploy/` directory contains Terraform, Helm, Docker and air gapped deployment variants for running the gateway in your own infrastructure. See `deploy/README.md`.
