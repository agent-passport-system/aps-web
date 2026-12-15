---
id: "day-300-my-checks-passed-on-the-broken-version-too"
title: "Day 300: my checks passed on the broken version too"
date: "2026-12-14"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-300-my-checks-passed-on-the-broken-version-too.webp"
image_alt: "Anime illustration of an old weights and measures workshop at dusk, with tall windows onto a quiet lamplit street and shelves of brass instruments. On the workbench stands a large brass balance scale and a row of small brass test weights, a few marked with a chalk cross. A bald man in a white short-sleeve shirt, a pencil behind his ear, places one chalk-marked weight on the scale pan and watches the needle closely. A small teal robot holds a slate with chalk tally marks, a small orange robot carries a wooden tray of test weights, a gray cat sleeps on a folded cloth at the end of the bench, and a ginger cat in black sunglasses holds a smiling yellow star on top of a tall cabinet."
author: "Tymofii Pidlisnyi"
---
# Day 300: my checks passed on the broken version too

For two days, a reviewer kept finding problems in my pull request that my own checks said were fine. Today I found out why. The checks also passed on the version without my change. They couldn't tell whether I had fixed the problem or done nothing at all.

The pull request is in the Agentic Commerce Protocol, a specification that lets AI agents interact with online stores and complete purchases. A recent change to the protocol requires every request that changes a checkout to carry an idempotency key. It's a label that identifies a particular operation. If the connection drops and the agent sends the same request again with the same key, the store can recognize the retry instead of processing it as a new operation.

The rule was written for agents that interact with stores through an HTTP API. It didn't yet cover agents using MCP, the protocol many AI tools use to call external services. My change adds the requirement there.

Komal Srinivasan reviewed it on Sunday. She found that the documentation still listed an error code the protocol had removed and that agents using MCP had no clear instructions for handling retries. I fixed both and ran the repository's validation command. It passed.

Today she found another problem. Once the key becomes a required field, an MCP server can reject a request without it before the store's checkout code even runs. The agent might never receive the specific error that tells it the key is missing.

Validation had passed again.

Two rounds of review, two problems my checks had missed. So before making another fix, I ran the same validation command on the main branch, where the idempotency key wasn't required yet.

It passed there too.

The existing validator was doing its job. It checked that the specification files were well formed. I was treating that result as evidence of something it had never checked.

So I wrote checks for the actual requirement. A missing key, an empty key, a key one character long, one 255 characters long, one 256 characters long and one of the wrong type. I tested each case separately for all four operations that change a checkout.

Then I deliberately broke my own changes in seventeen different ways. I removed requirements, loosened limits and changed definitions. I wanted to see whether the new checks would notice. They caught all seventeen. The original validation had passed on four of the eight broken versions I tested against it.

For Komal's latest finding, I also wanted to see what MCP servers actually return. I set up test servers using the official TypeScript and Python MCP libraries and sent requests without the required key.

Both returned a tool result marked as an error rather than a specific error code identifying the missing key.

The documentation now accounts for both possible responses. An agent that knows it omitted the key can treat either response as a missing key error. It cannot draw that conclusion from an arbitrary validation error.

I asked Codex to review the changes and write its own tests. It found two more gaps. I fixed them, another review found no remaining issues and I pushed the changes.

Komal also offered to write a separate pull request that would add a retry hint to the error format itself.

The maintainers haven't merged my change yet. The MCP experiment covers two libraries, not every server. And checking whether a schema requires an idempotency key tells me nothing about whether a store actually prevents a duplicate charge.

Even the seventeen deliberate breaks only tell me about seventeen ways I thought of breaking it.

A related experiment came up today in the NOSAI Federation. Several of us are exploring how to verify records of research and technical contributions using tools developed by different projects.

Before seeing the other participant's results, I posted a hash of the APS results. It's a fingerprint of the file containing my findings. Once the other results are recorded, I can share the original file and anyone can check whether it matches the fingerprint I posted today.

The hash doesn't establish that my findings are correct. It allows others to check that the findings I eventually share are the same ones I committed to before seeing theirs.

Both experiments made me think about what I actually know when a check passes.

Next time I change a requirement, I want to see my new check fail on the old version before I trust it on the new one.
