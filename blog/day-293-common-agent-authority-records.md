---
id: "day-293-common-agent-authority-records"
title: "Day 293: I published Common Agent Authority Records, and the next step is someone else's verifier"
date: "2026-12-07"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-293-common-agent-authority-records.webp"
image_alt: "Anime illustration of a river dock at dusk, with lanterns on the water, a stone bridge in the distance and townspeople with lanterns on the far bank. A bald man in a white short-sleeve shirt kneels and pushes a small wooden boat away from the dock. The boat carries a sealed box and a lantern. Beside him on the planks a tally board shows many marks and a single marked one circled. A small teal robot holds the boat's rope loosely, a small orange robot waves to the far bank, a gray cat sleeps on a coil of rope, and a ginger cat in black sunglasses holds a smiling yellow star on a mooring post."
author: "Tymofii Pidlisnyi"
---
# Day 293: I published Common Agent Authority Records, and the next step is someone else's verifier

Today I finally published something I've been working towards for quite a while.

My research into agent authority started with a relatively simple question. How do we let AI agents act on our behalf without giving them more authority than we intended?

Over time I became equally interested in another question.

How does someone establish what happened afterwards, especially when several independent systems were involved?

I believe records of agent authority, decisions and actions will become a new category of enterprise content. But for those records to be useful across organizations, we need common ways of interpreting and verifying them.

The past several days have been an experiment in developing those rules, beginning with revocation.

Yesterday we gave separate AI model sessions our specification and test inputs, without the expected answers or the reference verifier code.

Today we evaluated a separately developed Go verifier against 41 new test cases that were created after its implementation had been frozen.

It agreed with our expected results on 40 of them.

Across all 398 cases, it agreed on 397.

The remaining difference concerned how the two verifiers compared certificate names written in different encodings. Another implementation, written in Python, disagreed on three of the 41 new cases.

All of those differences are documented.

I'm happy with these results, but I also coordinated the experiments. The implementations were developed in separate AI sessions under instructions intended to keep them separate. This is not independent confirmation by another researcher or organization.

That's what I hope happens next.

I've named the initiative Common Agent Authority Records, or CAAR, and proposed it for hosting within the NOSAI Federation.

The first research candidate is now public, including the specification, reference verifier, test vectors and experimental evidence.

I want other builders to examine it, disagree with it and produce their own implementations.

Meanwhile, version 05 of the APS Internet-Draft was published, and our upstream security contribution made its way into cmake-js 9.0.0.

It's been a good day.

https://github.com/aeoess/common-agent-authority-records
