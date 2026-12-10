---
id: "day-294-checking-our-proofs-and-learning-from-other-implementations"
title: "Day 294: checking our proofs and learning from other implementations"
date: "2026-12-08"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-294-checking-our-proofs-and-learning-from-other-implementations.webp"
image_alt: "Anime illustration of a warm timber workshop with tall windows onto snowy mountains and a branch of pink blossom. Around a long wooden table of brass clockwork models, books and papers, a bald man in a white short-sleeve shirt rests his chin on his fist while six people lean in to talk with him. A small orange robot reads a sheet of paper, a small teal robot studies another through a magnifying glass, a gray cat sleeps on the table and another sleeps on a chair below, and a ginger cat in black sunglasses holds a smiling yellow star on a high shelf."
author: "Tymofii Pidlisnyi"
---
# Day 294: checking our proofs and learning from other implementations

With version 05 of the APS Internet-Draft published, we turned our attention back to the evidence supporting it.

One of the additions to this version is a mathematical model of selected authority properties, written in Lean. It examines delegation, the conditions under which an action can be admitted for execution and what happens to its financial commitments afterwards.

GPT reviewed the process we use to check the model and found that our automated audit could report success without having checked everything it was supposed to check. Two of the theorems cited in the Internet-Draft were also missing from part of the audit.

We replaced the manually maintained checks with an audit of the declarations in the compiled model and their dependencies.

The new process checks that every expected theorem and example produces a result. Missing results, duplicated results and contradictory reports now cause the audit to fail.

All 26 theorems and three examples passed. We also introduced 31 deliberate defects into the checking process to establish whether the audit would detect them. It detected all 31.

The mathematical model itself did not change. What changed was the evidence we have that our checking process does what we say it does.

Meanwhile, Staford Titus Selvaraj continued his interoperability work between AMEP and APS.

His latest contribution examines historical authority records after a signing key has been retired. An important question here is whether a record was created while its signing key was still authorized or whether someone produced it later and gave it an earlier date.

Our test cases uncovered something that AMEP had not previously represented. Staford extended his own implementation to address it and submitted the resulting evidence to the conformance lab.

I reproduced the historical key selection results using separate Python code. All five agreed. I also reproduced his earlier chain experiment on another machine, where AMEP's Python and JavaScript verifiers agreed across all 18 packets.

These are different kinds of evidence. I wrote the original test vectors, so my reproductions are recorded as author-produced. Staford's work provides the separate implementation perspective.

Another discussion was developing in the NOSAI Federation.

Takao Sato brought an example from VATE in which an agent is authorized to make a purchase, but the item changes before checkout while the price stays the same.

The agent still has sufficient spending authority. Its previous approval, however, was given for a different purchase.

Pablo, who maintains argentum-core, brought a related example involving the connection between an offer, the action requested and the resulting settlement.

Together, these examples suggested that our shared vocabulary should distinguish the terms offered by one party from the action requested by another. I proposed two additional record forms for discussion and began examining how the existing implementations represent those relationships.

And something important happened in the federation itself. Takao, representing VATE, and darklordVirtual, representing REMORA, became maintainers of our shared vocabulary repository.

I'm particularly happy about that.

The federation is becoming a place where independent builders contribute evidence, make decisions together and maintain something that belongs to all of them.

That was the idea from the beginning.
