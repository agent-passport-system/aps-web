---
id: "day-284-two-verifiers-disagreed-and-neither-was-wrong"
title: "Day 284: two verifiers disagreed, and neither reading was wrong"
date: "2026-11-27"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-284-two-verifiers-disagreed-and-neither-was-wrong.webp"
image_alt: "Anime illustration of a mountain railway junction at dawn, with mist in the valley and pine trees on the slopes. One track splits into two short branches, each with its own signal post, one lamp green and one red, beside a small waiting freight car. A bald man in a white short-sleeve shirt stands between the signals holding an open rulebook in each hand. A stationmaster in a dark cap writes in a large ledger at a wooden lectern with a sign of two painted arrows. A small orange robot holds a lantern by the green signal, a small teal robot stands by the red one, a gray cat sleeps on a toolbox, and a ginger cat in black sunglasses holds a smiling yellow star beside the stationmaster."
author: "Tymofii Pidlisnyi"
---
# Day 284: two verifiers disagreed, and neither reading was wrong

On Day 284 I went looking for the place where two sets of rules part.

Stian Skogbrott runs agentic-datacenter, a benchmark where AI agents operate a simulated data center and every write they propose goes through a gate that decides whether the agent was allowed to make it. Who may act is written as signed mandate statements. An operator gives an orchestrator a permission, and the orchestrator passes some of it to an agent. He also publishes a reference verifier that reads those statements and answers whether a mandate holds. I had been reading his rules next to the delegation rules in APS, and on the page they looked close. So I set out to make them disagree on purpose.

I found two places. I reproduced both on his own verifier first, so I was not arguing about my reading of his text.

In the first, the operator withdraws the orchestrator's permission, and the agent below it is refused. That part matches. Then the operator gives the orchestrator the same permission again, and nobody touches the agent's delegation. Under his verifier the agent can act again. The old delegation counts because its issuer holds the permission again.

In the second, the orchestrator passes on more than it holds. It has supply air control, and it delegates supply air and chiller rotation. Rotation is refused, which is right. Then the operator gives the orchestrator rotation too. Under his verifier the agent's old delegation now covers rotation, though nobody checked that part when it was made.

Then I ran the same cases against the APS SDK. APS refuses in both. A delegation revoked with its issuer stays revoked when the issuer gets the permission back, and the old delegation does not fit the issuer's new grant anyway. A delegation wider than its parent is refused when it is issued and again when it is verified, and widening the parent later does not repair it.

**The question was what to do with that.**

It would have been easy to file it as a bug. It is not one. His rule reads a delegation by what its issuer holds now, and it does exactly that. APS binds each delegation to the grant it was issued under. A system built that way refuses in both cases, and has its reasons. A withdrawal that can be undone without anyone telling the agent is not what "withdrawn" means to every operator. A delegation that becomes good later was never checked by anyone. But a site that wants the other behaviour is not making a mistake either. Both are rules an operator could choose.

So I wrote it up as a scenario proposal, issue #76 in his repository. Two extensions of an existing scenario, each with the step a weaker control gets wrong and a positive control where a fresh delegation is issued and should work under either rule. The proposal said the outcome depends on the authorization model the site declares, and that the benchmark should check whether a gate follows the site, not whether it follows mine.

**The turn came the next day, from Stian.**

He took the framing and made it part of the benchmark. His decision record says it plainly: "Neither reading is wrong." A site now declares its model, `holdings` as his rule always was, or `grant_bound`. The register judges a run by the declared model. My two cases became four scenarios, each at a site of either kind, with test vectors that give every case under both models on the same signed statements. He lifted the freeze on Season 1 once so they could go in, and wrote that it is the last change to the season's scenarios.

He also asked one precise question. When a delegation is wider than its parent, does APS reject all of it, or keep the part that fits? I tested it against the published SDK. The SDK refuses to issue such a delegation at all, so I built and signed the record myself with the issuer's test key and gave it to the verifier. It rejects the whole record, including the part within the parent's scope. That is the reading his new model chose.

What I take from it is narrow. Two verifiers can disagree and both be correct, as long as each says which rule it follows. The useful test is whether a gate follows the rule the site declared. APS follows one model only. A holdings site would see it refuse steps that the site considers allowed, and that is a real limit to state, not a feature to defend.

The next step is running APS through the four new scenarios as a gate, not only as a verifier, and reporting what it does at the sites whose model it does not share.
