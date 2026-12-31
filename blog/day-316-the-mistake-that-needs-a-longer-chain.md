---
id: "day-316-the-mistake-that-needs-a-longer-chain"
title: "Day 316: the mistake that needs a longer chain"
date: "2026-12-30"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-316-the-mistake-that-needs-a-longer-chain.webp"
image_alt: "Anime illustration of an old shipyard at noon in spring, with a big wooden ship on the slipway, pink blossom and a blue harbor. A long iron chain lies across the yard. A bald man in a white short-sleeve shirt kneels at its last link with a magnifying glass, while a small teal robot waves its arms beside a broken link in the middle. A small orange robot carries a new link, a gray cat sleeps in a coil of rope in a boat, and a ginger cat in black sunglasses holds a smiling yellow star on a wooden crane."
author: "Tymofii Pidlisnyi"
---
# Day 316: the mistake that needs a longer chain

I give Alice permission to read and create payments. Alice lets Ben read them. Ben tells Cara she can read and create payments. Cara passes both permissions on to Dan.

Look only at the last handoff and everything adds up. Cara gave Dan exactly what Ben gave her.

The trouble is one step earlier. Ben could only read.

Today I wanted to know whether our tests would catch a checker that looked only at the last handoff.

The question came from [nimadflow's finding at the Coalition for Secure AI](https://github.com/cosai-oasis/ws4-secure-design-agentic-systems/issues/410). A checker that missed the same kind of mistake had passed two other projects' test suites.

How would it do in ours?

I made that change to a local copy of the APS checker. The Agent Authority Conformance lab's tests still passed.

I counted 59 distinct APS delegation chains stored in the lab. The longest had three records. My example needs four. Leave Dan out and the mistake is right there in the last handoff, where even the faulty checker would catch it.

I tried similar changes against our TypeScript and Python SDK tests. Those tests passed too.

I added [79 tests in TypeScript](https://github.com/agent-passport-system/agent-passport-system/pull/412) and [79 in Python](https://github.com/agent-passport-system/agent-passport-python/pull/48). The verifier itself stayed as it was.

I also put [18 cases up for review](https://github.com/Agent-Authority-Conformance/aps-conformance-suite/pull/317) in the lab. I'd especially like to see how they run on a system I didn't write.
