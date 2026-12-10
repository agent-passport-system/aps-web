---
id: "day-295-a-signed-decision-and-the-evidence-behind-it"
title: "Day 295: a signed decision and the evidence behind it"
date: "2026-12-09"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-295-a-signed-decision-and-the-evidence-behind-it.webp"
image_alt: "Anime illustration of a hilltop picnic at sunset, with a snow-capped mountain, a river valley and a red maple tree. A man points at a map board titled Interoperability Field Tests with stops labeled VATE, Prokura, Umbrella and argentum-core, while others look on. A small orange robot types on a laptop and a small teal robot holds a tablet showing a green check. The bald man in a yellow jacket writes in an open notebook with a checklist headed APS, a gray cat sleeps on his lap, and a ginger cat in black sunglasses holds a smiling yellow star."
author: "Tymofii Pidlisnyi"
---
# Day 295: a signed decision and the evidence behind it

The discussion about common agent authority records became particularly interesting today.

Over the past several days, we had been examining how different systems represent grants, approvals, decisions, actions and revocation. Today the people building those systems started comparing what an independent verifier could actually establish from their records.

Takao and I worked through VATE's handling of revocation.

In one of his examples, a receiver obtains a signed revocation notice but cannot yet establish whether it should apply it. The receiver records that it is holding the notice. Later, after registering the status authority's new signing key, it receives the same notice and applies it.

Receiving the revocation and applying it are two separate events, even though the notice itself has not changed.

With Takao's agreement, I brought eight of VATE's scenarios into the Agent Authority Conformance Lab. I reproduced their results, and Takao checked the proposed cases against his implementation. All eight matched.

They are now in the lab as candidate cases, preserving VATE's original expected behavior. One of the rules in VATE allows work accepted before revocation to finish. Other systems may choose differently, and the cases are not intended to impose VATE's policy on them.

The discussion continued with Hossein Taheri, who is building Prokura, an agent payment authorization system.

Prokura produces signed decision records containing the inputs its authorization gate reports having used, including whether the agent's mandate was revoked, the applicable time and its spending history.

That raised three questions.

Can a verifier establish that the decision record is authentic?

Can it reproduce the decision using the recorded inputs?

Can it establish that those inputs were actually valid when the decision was made?

Hossein confirmed that Prokura's open verifier addresses the first question. It does not reproduce the authorization gate or independently establish the validity of its inputs.

Takao then tested this distinction against two VATE journals. He could reproduce the recorded decisions in both. But only one contained independently checkable evidence from the status authority for the status of the replacement key.

Hossein proposed distinguishing status that was never recorded, status asserted by the decision maker and status supported by independently verifiable evidence.

Val Rukhaylo brought another implementation into the discussion. His project Umbrella runs on an Android phone and enforces limits on AI agents using permissions approved by the phone's owner.

He published the receipt format, test vectors and a verifier, together with a mapping to our proposed record forms. The mapping also identifies what his records cannot establish, including what the agent did after a connection was permitted.

Pablo reviewed my mapping of argentum-core and corrected several details, including where its settlement figures originate.

None of these projects needs to change its own record format for this research to progress. We are learning which questions their evidence can answer and which distinctions our shared definitions need to preserve.

There was work on APS itself too.

A contributor to the conformance lab had raised questions about our Merkle proof construction. While examining the implementation, we found that the proof carries the numerical position of a receipt, but the verification function checks membership without authenticating that position.

We documented the distinction and added regression tests in the TypeScript, Python and Go SDKs. The existing proof formats and historical roots remain unchanged. Three pull requests are now open.

We also updated our OpenClaw plugin for its newer host version. Four integration tests had been failing because the plugin installation itself failed and the test runner continued without it. We corrected the setup, and all 65 tests passed against both the previous and newer host versions. The update is awaiting review.

Finally, the federation's boundary map reached its review deadline with two proposed connections still awaiting confirmation. I deferred both and restarted the review period for the revised map.

The past few days started with our attempt to establish common ways of interpreting evidence of agent authority.

Today several other builders brought their own records, implementations and verification results into that discussion.

This is how I hoped the work would develop. The definitions are becoming better because they have to account for systems that I did not build.
