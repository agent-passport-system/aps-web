---
id: "day-286-a-maintainer-answered-and-expiry-became-a-test"
title: "Day 286: an OWASP maintainer answered, and a delegation's own expiry became a test"
date: "2026-11-29"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-286-a-maintainer-answered-and-expiry-became-a-test.webp"
image_alt: "Anime illustration of a library reading room on a rainy evening, with warm desk lamps, tall bookshelves and city lights through rain-streaked windows. A bald man in a white short-sleeve shirt sits at a long wooden table reading a short handwritten letter beside an open card catalogue drawer and an hourglass that has run out. A small orange robot moves an index card from one stack to another, a small teal robot holds a second hourglass up to the lamp, a gray cat sleeps on a pile of books, and a ginger cat in black sunglasses holds a smiling yellow star on the window sill."
author: "Tymofii Pidlisnyi"
---
# Day 286: an OWASP maintainer answered, and a delegation's own expiry became a test

On Day 283 I added a case to our example for an OWASP pipeline control on the strength of an answer from someone outside the project. The example's README said that the SPVS maintainers had not confirmed that reading. On Day 286 they did, and the answer changed more than that sentence.

The control is SPVS 2.0 V3.10.2, Sub-Agent Permission Bounding. SPVS is OWASP's verification standard for build and deploy pipelines, and this control says a sub-agent cannot act with more permission than was explicitly delegated to it when it was invoked. Our example tests one part of that. An orchestrator gives a documentation sub-agent the right to edit docs. One enforcement point allows a docs edit and refuses eight attempts to touch the pipeline file, and the test checks the decision and the file separately, so a refusal that still changed the file would fail.

Ten days earlier I had opened issue #37 on the SPVS repository with three questions. Is refusing an overly broad delegation good evidence, or does a test have to show an operation was actually stopped? Do expiry and spending limits belong to this control? And if the sub-agent already holds permissions from another delegation, does this invocation's delegation still set its limit?

**Farshad Abasi, one of the SPVS maintainers, answered all three on Sunday evening.**

The core evidence is the stopped operation. Give the sub-agent a correctly narrow delegation, have it try the out-of-scope action, and show the call is denied and nothing changed. Refusing a broad delegation shows the grant logic works, not that the boundary holds. Time and cost limits belong to other controls, the ones for credential lifetime, per-invocation resource limits, and rate limits and quotas. And the delegation for this invocation is the ceiling, so what the sub-agent may do is the overlap with anything else it holds, never the sum.

The first and third answers matched what the example already did. The second came with one sentence beyond what I had asked. If the delegation itself carries an expiry, a sub-agent still acting after it lapses is also operating outside its delegation.

**That sentence moved one of our ratings.**

Next to the example we keep a provisional map of lab cases against SPVS controls. One row covered cases that bound how long a child delegation is valid compared with its parent, and I had rated it Analog, with a note that it stays Analog unless SPVS confirms that the permission delegated at invocation includes its validity period. His sentence is that confirmation. The row is now Partial, and it cites his comment.

It also showed a gap. The example tested scope and standing grants, but not a delegation simply running out. I added three requests. Under a short delegation that ends one minute after it is issued, a docs edit 30 seconds before the end is allowed. The same edit a minute after the end is refused as expired, and the file does not change. The same edit at that same later time, under the main delegation, is allowed. The last one is there so the refusal cannot be blamed on anything else. The keys and the root are still good, and the only thing that lapsed is the short delegation. If the enforcement point judges every request by the wall clock instead of the time the request states, the test fails, and that break was run to make sure.

The README now says the maintainer confirmed the reading, and links his comment. The change went into the conformance lab as #243.

None of this is OWASP endorsing APS. It says how one control should be read, and our example is one way to test part of it. It runs in one process against an in-memory repository, and the runner tells the enforcement point who the caller is. Whether a real pipeline holds the same boundary, against a sub-agent that can reach the files some other way, is still what an SPVS test of a pipeline has to show.

One more thing broke at midnight UTC. Two vocabulary entries reached their review dates, and the validator started failing every open pull request in the repository. I opened one issue per entry to check each against its own promotion rule, #300 and #301, and a pull request that gives both a week, #302. It waits for the maintainer who added one of the terms to agree, because the repository's rules say so, and they are the same rules for me.
