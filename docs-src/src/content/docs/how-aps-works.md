---
title: How APS works
description: Follow one refund from permission to a record someone else can check, and see what runs on your side, what you have to connect, and what the records can't tell you.
---

A shop owner gives an AI assistant permission to issue refunds of up to $50 each, with a total limit of $200 for the day.

The assistant refunds $20. At 10:05, the owner withdraws permission. Five minutes later, the assistant tries to refund another $15.

What stops the second refund? And how can the shop later show which decisions it made and why?

This example uses APS to answer both questions. You can run it on your own computer without creating an account or connecting to a payment provider.

In this example, the refund service checks each request before calling a simulated payment provider. It signs both the approval and the refusal.

## One refund, step by step

This is what the program prints. Its times and keys are fixed, so you get the same result.

```text
1. permission signed: refunds up to 50, 200 in total, until 17:00
2. refund of 20 on order-1001: permit | payment provider calls: 1
3. permission withdrawn at 10:05, recorded by the service: true
4. refund of 15 on order-1002: deny REVOKED | payment provider calls: 1
```

### 1. The owner gives permission

The owner signs a **delegation**. It names this agent and allows refunds only, up to $50 at a time and $200 in total, today until 17:00. The agent can present it but can't change it, because a changed copy no longer matches the owner's signature.

If the agent were allowed to pass work to another agent, the permission it passes on could be narrower than its own, never wider. In this example the owner doesn't allow that.

The format of this record, and the rules for checking it, are the **protocol**. It is written down in the [APS Internet-Draft](https://datatracker.ietf.org/doc/draft-pidlisnyi-aps/), so a program that never uses our code can read the same record. The [implementation specifications](/docs/specs/) cover the parts that come with our SDK.

### 2. The agent asks, and the service checks

The agent signs a request to refund $20 on one order and sends it to the refund service. Before it pays, the service checks the owner's signature, the dates, whether the permission was withdrawn, whether refunds are covered, and how much is left to spend. Then it signs its decision, calls the payment provider and signs the result. A request that is malformed, altered or sent twice is turned away earlier, and this example signs no decision for it.

The code that checks and then acts is called the **enforcement boundary**. This example writes its own with an **SDK**, the library for your language.

The other way is the **gateway**, an HTTP service you run that answers permit or deny. Gateway release 0.5.3 doesn't reproduce this example. It reads an older delegation format, not the record the owner signed here, and it signs its refusals but not its permits. Choose the SDK if you need the records on this page. [The gateway](/docs/gateway/) describes what it does.

The boundary works only if the agent has no other way in. An agent that holds the payment key itself can skip every check.

### 3. The owner withdraws the permission

The owner signs a **revocation**, and the refund service records it. The agent still has its copy of the permission, and its signature is still genuine.

The service has to receive the revocation. APS defines the record and how to check it. Delivering it to every service that accepts the permission is your job. A service that can't find out whether a permission was withdrawn gets the answer `indeterminate`, and should refuse.

### 4. The agent tries again

The agent asks for another refund. The service finds the revocation, signs a refusal with the reason `REVOKED` and stops. The simulated payment provider was called once in the whole run.

### 5. The accountant checks the records

The accountant gets the signed files and runs a second program. It holds no private key and contacts nobody, including us.

For this demonstration, the public keys come with the example files. In a real audit, the accountant obtains them independently. The program checks the signed records and the permission's status at the recorded times. Checking the remaining budget requires the relevant spending history.

```text
withdrawal signed by the owner: valid
order-1001: permit | permission in force | decision valid | result valid
order-1002: deny | permission not in force (REVOKED) | decision valid | result none
altered copy: invalid
```

The first refund was allowed while the permission was in force. The second was refused after the withdrawal. In the last line the program changed the refusal to an approval, and the signature no longer matched.

A signed decision or result is called a **receipt**.

## What the records don't tell you

- **That the money moved.** The result receipt is the refund service's own signed statement. In a real shop, compare it with the payment provider's records.
- **That the daily total was respected.** The service checked it at the time. To check it again, the accountant needs every refund made under the permission.
- **That nothing is missing.** The files show what they contain. A service could leave out a receipt.
- **That the refund was a good decision.** It was within the owner's limits. Nobody checked whether the customer deserved it.
- **When something really happened.** The times are the ones the signers wrote.

[Receipts: what they prove](/docs/receipts/) explains each of these.

## MCP appears in two different places

MCP is the protocol that lets an AI application call tools. APS meets it in two ways, and only the second one stops anything.

| | Use APS from an MCP client | Check MCP tool calls with APS |
| --- | --- | --- |
| What it is for | Trying APS from Claude Desktop, Cursor or another client | Refusing a tool call the agent has no permission for |
| What you run | The [APS MCP server](/docs/mcp-server/) on your computer | Your own MCP host or server, with the SDK's check in front of its tools |
| What happens | The agent gets tools that create and check APS records | Each call carries a signed authorization, and the tool runs only after it passes |
| Does it control other tools? | No | Yes, the tools behind your check |

Installing the APS MCP server doesn't protect any other tool. [Check MCP tool calls](/docs/mcp-tool-calls/) shows the second setup.

## What runs where

| Part | What it is | Works on its own | What you have to add |
| --- | --- | --- | --- |
| [Protocol](/docs/specs/) | The record formats and checking rules | It is a document | An implementation |
| [SDKs](/docs/languages/) | Libraries that create and check records | Yes, in your program, with no service | Key storage, a list of trusted keys, delivery of revocations, and durable storage for spending and used requests |
| [MCP server](/docs/mcp-server/) | A reference server for trying APS from an MCP client | Yes, on your computer | Nothing to try it. It keeps revocations in memory and forgets them when it stops |
| [Gateway](/docs/gateway/) | An HTTP service that answers permit or deny | Yes, once you build and run it | A database, a place in front of your API, and `enforce` mode, because a new account only observes. In gateway 0.5.3 a new account is also limited to three agents and 1,000 checks a month |
| [Conformance lab](/docs/status/) | Shared tests for checking an implementation against the rules | Yes, on your computer | Your implementation's results |

The examples in this documentation run locally. They require no hosted APS account.

No released package meets every requirement the draft sets for an enforcement boundary. [Authority and revocation](/docs/authority/#implementation-status) lists what is missing.

Some parts are still experimental, including the capability tokens in the MCP server and the features the draft marks Candidate. [Status and conformance](/docs/status/) explains the labels.

## Run it yourself

You need Node.js and a copy of the [example folder](https://github.com/agent-passport-system/aps-web/tree/main/docs-src/examples/governed-action).

```bash
npm install
node refund-scenario.mjs
node refund-verify.mjs
```

The first program writes the signed records to `refund-evidence`. The second reads only those files. Change any signed value in them and run the second program again to see the check fail.

## Where to go next

- [Quickstart](/docs/quickstart/) builds a boundary in code, with six cases.
- [Authority and revocation](/docs/authority/) covers limits, passing authority on and withdrawing it.
- [The gateway](/docs/gateway/) is for an HTTP API you already have.
- [Receipt families and verification](/docs/receipt-verification/) is for the accountant's side.
