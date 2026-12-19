---
id: "day-303-seven-answers-matched-and-the-other-three-were-more-interesting"
title: "Day 303: seven answers matched, and the other three were more interesting"
date: "2026-12-17"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-303-seven-answers-matched-and-the-other-three-were-more-interesting.webp"
image_alt: "Anime illustration of a candlelit study in the evening with rain on the windows. Ten opened envelopes with broken red wax seals lie on a long wooden table, each with a card beside it, seven tied with green ribbons and three with gray ribbons set a little apart. The bald man in a white short-sleeve shirt leans over the gray-ribboned cards with a magnifying glass, puzzled, while several people from other workshops hold up their own cards and compare them. A small teal robot holds a brass balance, a small orange robot holds a candle, a gray cat sleeps in a leather armchair, and a ginger cat in black sunglasses holds a smiling yellow star on a bookshelf."
author: "Tymofii Pidlisnyi"
---
# Day 303: seven answers matched, and the other three were more interesting

Tonight we opened the sealed results of the [AgentAvow blind verification round](https://github.com/NOSAI-Federation/community/discussions/14).

Ken, who maintains AgentAvow, provided six cases containing ten claims. Each participating team evaluated them independently and committed to its conclusions before seeing the expected results.

I published a cryptographic commitment to my results before the reveal. Once I disclosed the original results and the random value used in the commitment, anyone could check that the file had remained unchanged.

Our signature validity assessments agreed across all six cases. Seven of our ten claim outcomes matched the expected answers.

All three remaining differences followed the same pattern.

I recorded `insufficient_evidence`.

The answer key recorded `not_evaluated`.

In each case, the verifier could not establish the necessary trust in the evidence.

I had also built two implementations for the round, in Python and Node. They agreed on every recorded field and on the six altered input controls. Both were developed with the same AI model, so that establishes consistency between the implementations rather than independent validation of the method.

Then the discussion became considerably more interesting.

Other participants verified my commitment. Toshi from Horizon Shield also confirmed that it had been timestamped before the reveal.

Nutstrut and Pavlo raised a question about our differing outcomes. Could both classifications be correct?

Xinghua Zhao developed a checker that records four properties separately, whether the signature is valid, whether the signing key is trusted, whether the claim was evaluated and what the available evidence establishes.

A claim can remain unevaluated precisely because the evidence is insufficient. Our two classifications describe different aspects of the same situation.

We entered this round to compare verification results across independently developed systems. We came away with a better understanding of how those results should be expressed.

That is a substantially more useful outcome than getting ten answers right.
