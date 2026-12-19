---
id: "day-301-a-new-home-for-common-agent-authority-records"
title: "Day 301: a new home for Common Agent Authority Records"
date: "2026-12-15"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-301-a-new-home-for-common-agent-authority-records.webp"
image_alt: "Anime illustration of a large stone archive hall on a bright winter morning, snow beyond tall arched windows. The bald man in a white short-sleeve shirt, a pencil behind his ear, hands a heavy wooden crate of index cards across an oak counter to several smiling people in different colored aprons who take it together. Further along the counter a young person in a dark green coat holds up one card with a small red tab and points at it, beside two small brass card-reading machines, one with a green lamp and one with a red lamp. A small teal robot holds a ledger, a small orange robot pushes an empty trolley, a gray cat sleeps on a radiator under the window, and a ginger cat in black sunglasses holds a smiling yellow star on top of a tall card cabinet."
author: "Tymofii Pidlisnyi"
---
# Day 301: a new home for Common Agent Authority Records

Today, Common Agent Authority Records became a research candidate hosted by the NOSAI Federation.

For the past few weeks I've been working on a shared format for records of AI agent authority, starting with revocation.

A customer withdraws an agent's permission in one system. The agent's provider acknowledges it in another. A third service reports that it applied the change. Each system keeps its own records.

Could someone who participated in none of those events verify the records using entirely different software?

CAAR is my attempt to answer that question. The research candidate includes a written specification, a Python reference verifier, separately developed verifiers and 398 test cases with published expected results.

Until now the project lived under my personal GitHub account. On December 8 I proposed transferring it to the NOSAI Federation, a community of independent projects working on AI agent governance.

Five projects supported the proposal during the public review period: VATE, argentum-core, AgentAvow, Horizon Shield and SINT.

SINT also asked that the decision record identify who maintains the candidate, which version was reviewed and what a project would need to demonstrate before claiming compatibility.

The repository has now moved. I downloaded the release archives again and confirmed their hashes remain unchanged.

The distinction matters. The federation hosts the research candidate without endorsing or adopting its specification. Anyone can examine it, disagree with it or build another verifier.

**An update from December 17.**

On December 15, the day of the move, Quelum, known as Shxnque on GitHub, [reported a disagreement](https://github.com/NOSAI-Federation/common-agent-authority-records/issues/1) between our reference verifier and a separately developed verifier over how unsupported evidence should be classified.

Quelum read the specification, identified the correct interpretation and [proposed a correction](https://github.com/NOSAI-Federation/common-agent-authority-records/pull/2).

I reproduced the discrepancy and confirmed that the interpretation was correct. The existing test suite still passes with the correction.

The original release will remain unchanged. The correction will be recorded separately and credited to Quelum.

This is how I want the project to develop. The reference implementation should have to demonstrate that it follows the specification, just like every other implementation.

[Common Agent Authority Records](https://github.com/NOSAI-Federation/common-agent-authority-records)
