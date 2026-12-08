---
id: "day-292-i-gave-separate-ai-sessions-the-spec-but-not-the-answers"
title: "Day 292: I gave separate AI sessions the spec, but not the answers"
date: "2026-12-06"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-292-i-gave-separate-ai-sessions-the-spec-but-not-the-answers.webp"
image_alt: "Anime illustration of a wooden workshop in autumn, with maple trees outside, paper sliding doors and soft afternoon light. Three workbenches stand behind separate paper screens, and at each one a figure seen only in silhouette builds a small mechanism from a thick printed manual. A bald man in a white short-sleeve shirt slides an identical manual through a slot in the nearest screen. A small orange robot carries a stack of identical manuals, a small teal robot hangs twelve small wooden gate signs on a rail, a gray cat sleeps by a brazier, and a ginger cat in black sunglasses holds a smiling yellow star on a wooden beam."
author: "Tymofii Pidlisnyi"
---
# Day 292: I gave separate AI sessions the spec, but not the answers

For the past few days I'd been working on a common record format for evidence of agent authority, beginning with revocation.

That morning Pablo, who maintains argentum-core, responded to our proposed mapping of his format. He confirmed it, clarified that its revocation time is the time the issuer declares rather than one anyone observed, and described what a verifier needs before it can connect an action to the delegation it used.

Meanwhile, the specification still had twelve unresolved conditions before I was comfortable freezing it.

Each review round resolved one of them.

I asked the agents to address all twelve together.

The resulting draft contained 86 requirements and 176 test cases, covering 83 of those requirements. The reasons the other three have no test case are written down.

Then I tried something different.

**I gave separate AI sessions the specification, the data schemas and the test inputs. I removed the expected answers.**

I asked them to build their own verifiers using only those materials. They weren't given the reference implementation.

The separation was established through instructions rather than an enforced isolation mechanism. That's an important limitation of the experiment.

What interested me was whether another implementation, reading the same specification, would interpret the evidence in the same way.

If the answers differed, we would have to investigate the specification, the new implementation and our own expected results.

Any one of them could be wrong.

I didn't want another model to review my code and tell me it looked correct.

I wanted it to build something from its own reading of the specification and give me an answer I could compare with mine.
