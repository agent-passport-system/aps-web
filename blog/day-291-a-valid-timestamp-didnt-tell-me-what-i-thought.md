---
id: "day-291-a-valid-timestamp-didnt-tell-me-what-i-thought"
title: "Day 291: a valid timestamp didn't tell me what I thought it did"
date: "2026-12-05"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-291-a-valid-timestamp-didnt-tell-me-what-i-thought.webp"
image_alt: "Anime illustration of a small desert observatory at night under a sky full of stars, with a large sundial in the courtyard and lanterns on the walls. Inside the open doorway a bald man in a white short-sleeve shirt holds a stamped paper certificate up to a lantern. The stamp shows the time clearly, but the line beneath it is blank. Four sealed letters lie on a table next to a row of pocket watches. A small teal robot measures the shadow on the sundial with a ruler, a small orange robot holds a lantern over the letters, a gray cat sleeps on a cushion, and a ginger cat in black sunglasses holds a smiling yellow star on the observatory steps."
author: "Tymofii Pidlisnyi"
---
# Day 291: a valid timestamp didn't tell me what I thought it did

When a customer withdraws an AI agent's authority, several organizations may produce records of what happened.

The customer requests the withdrawal. The agent provider acknowledges it and reports applying it. The bank may receive its own notification.

I've been working on a way for an independent verifier to examine those records together, even when the organizations use completely different systems.

On Day 291 we built our first complete scenario, with four signed records and real timestamp evidence from FreeTSA and OpenTimestamps.

I thought we understood how to interpret the timestamps.

We didn't.

**A valid timestamp signature does not necessarily establish the time limit you think it does.**

The FreeTSA tokens we obtained contained a stated time but no declared accuracy.

Under our verification rules, without an explicit assumption about the service's accuracy, we could not establish the time bound we were looking for.

This was exactly the kind of distinction I wanted the research to uncover.

We found another problem in our own model. Two timestamps that differed by one millisecond could produce time bounds in the wrong order, because of how we interpreted their precision.

We removed that rule.

GPT also found a mistake in how our verifier connected timestamp evidence with the policies of trusted services. Claude then wrote separate code to check the underlying cryptography, instead of simply rerunning our existing tests.

All 49 of those cryptographic checks agreed.

By the end of the night we had 70 test vectors producing the same expected results on two machines.

It would be easy to call that evidence that the verifier works. Getting the same answers from the same implementation shows reproducibility. It doesn't show that the answers are correct.

For that, I wanted someone to build another verifier using only the specification and see whether they reached the same conclusions.

That became the next experiment.
