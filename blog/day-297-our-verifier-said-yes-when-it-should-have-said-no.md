---
id: "day-297-our-verifier-said-yes-when-it-should-have-said-no"
title: "Day 297: our verifier said yes when it should have said no"
date: "2026-12-11"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-297-our-verifier-said-yes-when-it-should-have-said-no.webp"
image_alt: "Anime illustration of a wooden railway signal box at night in falling snow, with a warm hanging lamp, an iron stove and snowy tracks curving away under a full moon. A bald man in a white short-sleeve shirt holds open a large rulebook and points at a row of tall signal levers. A small teal robot holds up a lantern, a small orange robot standing on a stool fits a brass locking bar to one of the levers, a gray cat sleeps on a plaid blanket by the stove, and a ginger cat in black sunglasses holds a smiling yellow star on the windowsill."
author: "Tymofii Pidlisnyi"
---
# Day 297: our verifier said yes when it should have said no

I gave our SDK two signed records. The first contained a policy decision denying an action. The second described the result of that action and pointed back to the denial.

The verifier accepted them.

Yesterday I left four pages of the APS documentation on the previous version of the specification because I wanted to compare their contents against the actual code before updating them. Today that decision led to a security fix.

One of those pages explains how a developer can verify the relationship between a policy decision and an action result.

In APS, an enforcement point can produce a signed record of its decision about an agent's requested action. A subsequent record can describe the result. When someone receives those records, perhaps during an audit or a payment dispute, they should be able to examine whether the result belongs to the decision that allowed the action.

Section 7.6 of our current draft specifies that relationship. The records must identify the same agent, action and delegation. A denial cannot serve as the preceding decision for a result.

While reviewing the rewritten documentation against the implementation, we discovered that the SDK was checking considerably less.

It verified that the earlier record was a properly formed policy decision. It checked that the result referenced that particular record by its hash and that the decision reference matched. Those checks were working. The missing part was whether the two records described the same authorized action.

I reproduced the problem with version 9.0.4 of the published TypeScript package. Changing the agent, action or delegation could leave the verification result valid. A result following a denial could pass too.

Finding the defect was only the beginning. I needed to determine which releases were affected.

The stage continuity requirements had entered the specification in draft -05 four days earlier. The verification function had existed since September, when we were working against earlier revisions of the protocol.

There was a reasonable question here. Should we treat this as an implementation that had fallen behind a new specification, or as a security defect that had existed since the function was introduced?

I went back to our own changelog.

When we released the function, we described it as binding an action result to the policy decision it followed. The documentation said that the preceding record represented the decision consumed by the action result.

That was the promise we had made to developers in September. An action that was denied should never consume that denial as permission to proceed. The function was already falling short of its documented purpose, regardless of which revision of the specification happened to be current.

That determined the affected release ranges. For TypeScript, the problem existed from 7.1.0 through 9.0.4. For Python, it existed from 4.1.0 through 5.0.0.

The next question was what an attacker could actually do with it.

The result's signature was still verified and the earlier decision was still bound by its hash. Under the caller configuration we tested, someone without the enforcement point's signing key could not simply manufacture a passing pair.

The defect mattered when the enforcement point itself produced inconsistent records, whether through a bug, misconfiguration or compromise. The verifier failed to detect contradictions it was supposed to catch.

There is an important limit here. Even a corrected verifier cannot establish that every statement signed by an enforcement point is true. It can establish whether the supplied records satisfy particular cryptographic and structural requirements. Checking their continuity is one of those requirements.

The affected check was optional and disabled by default. A search of public code found no use outside our own repositories that supplied the preceding decision record to this function. That gives us some information about exposure, although it tells us nothing about private deployments.

Our own payment example used it. That alone was enough reason to take the finding seriously.

We added the missing comparisons and explicit error codes for each failure. The release also included fixes for repeated attestations being counted toward an activation threshold and for an in-memory revocation store exposing mutable references.

After running the test suites in a clean environment matching the release workflow, we published TypeScript 9.0.5 and Python 5.0.1. Six security advisories followed, covering the three issues in both implementations. The receipt verification defect was rated medium.

Draft -06 was published on the IETF Datatracker the same day.

There is still something to revisit in the conformance lab. An older test case, written against draft -03, says that changing the agent between records has no explicit rule governing it. That was an accurate observation about the earlier text. The newer specification now contains such a rule.

The SDKs have been corrected. The documentation has been updated. The old test still needs to be preserved as evidence of what the earlier specification required, while a new expectation is established for the current one.

Yesterday I was worried about putting a new version number on an old explanation.

Today I found out what can be hiding underneath that explanation.
