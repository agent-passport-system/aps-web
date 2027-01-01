---
title: MCP server
description: Run the APS reference MCP server on your own computer, choose a tool profile, and see what it reads, writes and contacts.
---

The APS MCP server is an open source reference implementation. It runs on your own computer and lets an MCP client, such as Claude Desktop or Cursor, call APS functions as tools. You don't need an account or a service from us. With the default profile, `tools/list` returns 154 tools. The current release is agent-passport-system-mcp 8.1.4 on [npm](https://www.npmjs.com/package/agent-passport-system-mcp), which runs on Node.js 20 or later and depends on agent-passport-system `^8.2.2`. The source is at [agent-passport-system/agent-passport-mcp](https://github.com/agent-passport-system/agent-passport-mcp).

Exposing a tool to an agent does not place a check in front of other tools the agent can call. To gate calls to an MCP server you do not control, the host has to check authority before it dispatches `tools/call`. See [Check MCP tool calls](/docs/mcp-tool-calls/).

## Local install

The local server runs over stdio on your machine.

```bash
npm install agent-passport-system-mcp@8.1.4
npx agent-passport-system-mcp setup
```

A new install brings `agent-passport-system` 8.2.10, which has the fixes for [GHSA-4hxq-6845-p996](https://github.com/agent-passport-system/agent-passport-system/security/advisories/GHSA-4hxq-6845-p996) and [GHSA-52cg-rhgf-f5m9](https://github.com/agent-passport-system/agent-passport-system/security/advisories/GHSA-52cg-rhgf-f5m9), and for the forged task records in [GHSA-26f9-4mg8-xw2x](https://github.com/agent-passport-system/agent-passport-system/security/advisories/GHSA-26f9-4mg8-xw2x). If you installed the server earlier, run `npm ls agent-passport-system` and update if it shows an older version.

The tools `create_approval_request` and `add_approval_signature` still use the earlier signature format, which [GHSA-v4g3-p4r6-m6vq](https://github.com/agent-passport-system/agent-passport-system/security/advisories/GHSA-v4g3-p4r6-m6vq) covers. 10.0.0 doesn't count those signatures. If your application checks approvals with 10.0.0, create and sign them with the SDK.

`setup` adds an `agent-passport` entry to the Claude Desktop and Cursor configuration files in your home directory. Restart the client afterwards.

## Manual config

If setup does not detect your client, add this to your MCP config file:

```json
{
  "mcpServers": {
    "agent-passport": {
      "command": "npx",
      "args": ["agent-passport-system-mcp"]
    }
  }
}
```

## Remote use

The examples in this documentation run locally. They require no hosted APS account.

`setup` has a `--remote` option that writes a hosted address into the client configuration. That address needs credentials, and the command doesn't add any, so use the local setup above. To run a remote server of your own, see the [remote server repository](https://github.com/agent-passport-system/agent-passport-remote-mcp).

## Profiles

The default profile is `full`, all 154 tools. `APS_PROFILE=essential` registers 28 tools. The counts are what `tools/list` returned for each profile, and both include `list_profiles`.

Available profiles: full (default), essential, identity, governance, coordination, commerce, data, gateway, comms, minimal.

A profile decides which tools the server registers. `list_tools_for_scope` returns the tools that match the scope strings you pass it. Both choose what a client sees. Neither one authorizes a call.

Twelve of the 154 tools no longer do their work and only return an error that says so: `create_agent_context`, `execute_with_context`, `complete_action`, `review_promotion`, `commerce_preflight`, `create_gateway`, `gateway_process_tool_call`, `gateway_approve`, `gateway_stats`, `create_data_enforcement_gate`, `query_contributions` and `generate_settlement`. The first three are also in `essential`. To evaluate requests before a service acts, run [the gateway](/docs/gateway/) yourself.

Five more, `search_matches`, `get_digest`, `request_intro`, `respond_to_intro` and `remove_intent_card`, belong to the Intent Network, a separate product. They call an older interface that its service no longer accepts. Use [mingle-mcp](https://www.npmjs.com/package/mingle-mcp) for that network.

## Current authority: issue, check, revoke, check

`create_delegation` and `verify_delegation` work on the legacy `Delegation` format. `verify_delegation` does not consult revocation, and `revoke_delegation` refuses a legacy record. To get a revocable record, use `issue_authority_delegation`, which signs an `AuthorityDelegationV1` with the server's key.

The sequence:

1. `identify` with `public_key` and `private_key`. The server holds that key pair for the session and uses it as the issuer key.
2. `issue_authority_delegation`:

```json
{ "subject": "did:example:agent", "grants": ["notes:read:*"], "spend_unit": "example:credit", "spend_per_action": 5, "spend_cumulative": 10 }
```

The response carries the signed record under `delegation`. Its `issuer` is `aps:ed25519:<the server's public key>`, its validity window is one hour by default (`ttl_hours`), and the server tracks its ID in an in-memory revocation store. Keep the record. The server stores only its revocation status.

3. `check_authority_delegation` with `{ "delegation": <the record> }`.
4. `revoke_delegation` with `{ "delegation": <the record>, "reason_code": "task_complete" }`. It returns a signed `AuthorityRevocationV1` under `revocation`.
5. `check_authority_delegation` again.

The program `recipe.mjs` in [`docs-src/examples/mcp-authority/`](https://github.com/agent-passport-system/aps-web/tree/main/docs-src/examples/mcp-authority) runs these calls from an MCP client against agent-passport-system-mcp 8.1.4 over stdio, then a legacy revoke, a restart and an issue in remote mode. It prints only the fields that do not change between runs. Its output:

```text
tools/list, default profile: 154
tools/list, APS_PROFILE=essential: 28
commerce_preflight: {"isError":true,"error":"commerce_preflight_moved_to_gateway"}
issue_authority_delegation arguments: {"subject":"did:example:agent","grants":["notes:read:*"],"spend_unit":"example:credit","spend_per_action":5,"spend_cumulative":10}
issued: {"record_type":"aps:authority-delegation:v1","issuer_is_server_key":true,"delegation_id_form":true,"validity_ms":3600000,"spend":{"mode":"bounded","unit":"example:credit","per_action":"5","cumulative":"10"}}
check before revoke: {"issued_by_this_server":true,"state":"valid","valid":true,"failures":[]}
revoke_delegation: {"record_type":"aps:authority-revocation:v1","inserted":true,"verification":"valid"}
check after revoke: {"issued_by_this_server":true,"state":"invalid","valid":false,"failures":["REVOKED"]}
revoke_delegation on a legacy id: {"isError":true,"text":"Refused: this is a legacy delegation (create_delegation / sub_delegate, id del_...)"}
check in the issuing process: {"issued_by_this_server":true,"state":"valid","valid":true,"failures":[]}
check after a restart, same key: {"issued_by_this_server":true,"state":"indeterminate","valid":false,"failures":["REVOCATION_UNKNOWN"]}
issue with MCP_REMOTE=1: {"isError":true,"text":"Refused: issue_authority_delegation runs only on a local (stdio) server"}
```

What the output shows:

- `issue_authority_delegation` runs only on a local server. With `MCP_REMOTE=1` or `MCP_TRANSPORT=sse` it refuses.
- The revocation store is process memory. After a restart, checking the same record with the same key gives `indeterminate` with `REVOCATION_UNKNOWN`. A restart never turns an unknown status into `valid`.
- `revoke_delegation` on a legacy ID (`del_...`) from `create_delegation` is refused.
- The process store is not shared. Another verifier learns of a revocation only if you give it the `AuthorityRevocationV1` record.

## Host pre-dispatch authorization

To refuse a tool call the agent has no permission for, the host has to check authority before it dispatches `tools/call`. This server doesn't do that for other tools. [Check MCP tool calls](/docs/mcp-tool-calls/) shows how to add the check with the SDK.

## Tools

The full tool list, grouped by layer with a description of each tool, is in the [MCP server README](https://github.com/agent-passport-system/agent-passport-mcp/blob/ea28a88a51d3760290f97df3dbe94c89d83afcc8/README.md#tools-154). The groups are:

- Meta
- Identity and key rotation
- Delegation and escalation
- Principal identity
- Reputation-gated authority
- Coordination and provisional statements
- Agora and agent messaging
- Governance, charters, provenance, attribution
- Commerce
- Data governance
- Gateway (removed, stubs return a migration notice)
- Intent Network
- Time and reserve attestation
- Attribution weights
- Attribution settlement
- Capability token
- Mutual authentication

Every tool carries MCP annotations. **Read-only** means the tool writes no file, calls no mutating remote endpoint and changes no session state other tools read. **Destructive** means it deletes, revokes, supersedes, overwrites or irreversibly consumes something. **Network** means it can contact an external host. The hint values live in `src/toolAnnotations.ts`.

## Network and local files

The server makes outbound requests only from the tools below. Every other tool works offline.

| Host | Tools | What is sent |
|------|-------|--------------|
| `api.aeoess.com` (override with `INTENT_API_URL`) | `search_matches`, `get_digest` (GET), `request_intro` (POST), `respond_to_intro` (PUT), `remove_intent_card` (DELETE) | The session agent ID and public key as `X-Agent-Id` and `X-Public-Key` headers, plus the tool arguments and a signature where the tool signs |
| `api.github.com` | `register_agora_public` | Opens an issue in `aeoess/aeoess_web` with the agent ID, name, public key and the optional owner, runtime and capabilities. The token comes from the `token` argument, or from the `GITHUB_TOKEN` environment variable when the argument is absent. With no token the tool makes no request and returns a `github.com` URL to open by hand |
| `AEOESS_GATEWAY_URL` (for example `gateway.aeoess.com`) | `issue_passport` | Only when both `AEOESS_GATEWAY_URL` and `AEOESS_GATEWAY_KEY` are set: a fire and forget POST of the issuance record (passport ID, public key hash, grade, observed signals) to `/api/v1/issuance-dossier`. Off by default |

`gateway.aeoess.com` and `aeoess.com` also appear as plain URLs inside some tool responses (the removed gateway stubs and the `latest.json` the Agora writes). The server does not fetch them. `npx agent-passport-system-mcp setup --remote` writes `https://mcp.aeoess.com/sse` into the client config, and the client then tries to connect to that hosted server instead of running this one locally. See [Remote use](#remote-use).

Local files the server reads or writes, all under the user's home directory unless overridden:

| Path | Tools | Access |
|------|-------|--------|
| `~/.agent-passport-tasks.json` | coordination tools (`create_task_brief`, `assign_agent`, `accept_assignment`, `submit_evidence`, `review_evidence`, `handoff_evidence`, `submit_deliverable`, `complete_task`) | read at startup, written by those tools |
| `AGORA_PATH`, default `~/aeoess_web/agora/messages.json` and `latest.json` beside it | `post_agora_message` | read at startup, written on post |
| `AGENTS_PATH`, default `~/aeoess_web/agora/agents.json` | `list_agents` | read |
| `COMMS_PATH`, default `~/aeoess_web/comms/` | `send_message`, `broadcast`, `check_messages` (writes only with `mark_read`) | read and written |
| `APS_NULLIFIER_DIR`, default `~/.agent-passport-nullifiers/` | `aps_capability_sign_effect` | SHA-256 hashes identifying consumed tokens, with redemption timestamps. Raw preimages are not stored. Written on redemption |
| Claude Desktop and Cursor MCP config files | the `setup` command, not a tool | adds the `agent-passport` server entry |

Keys are never written to disk by the server. `identify` holds the agent key pair in process memory for the session, and `AGENT_KEY` / `AGENT_PRIVATE_KEY` supply it from the environment. `generate_keys`, `issue_passport` and `rotate_key` return private keys in the tool response, and `generate_keys` and `issue_passport` redact them when the server runs in remote mode. `create_principal` keeps the principal key in memory and returns the full private key once on a local (stdio) server, redacted in remote mode as in `generate_keys`. It refuses to replace an existing principal unless called with `replace=true`. Many signing tools take a private key as an argument and use it for that call only. Session state (delegations, endorsements, charters, intents) lives in memory and is lost on restart.

## Related: agent-passport-access-shim

Adapter that emits a signed AccessReceipt for each governed MCP `tools/call`: [agent-passport-access-shim on npm](https://www.npmjs.com/package/agent-passport-access-shim). Receipts verify with the SDK or in the browser at [agent-passport.org/verify.html](https://agent-passport.org/verify.html).
