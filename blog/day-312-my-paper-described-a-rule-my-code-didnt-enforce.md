---
id: "day-312-my-paper-described-a-rule-my-code-didnt-enforce"
title: "Day 312: my paper described a rule my code didn't enforce"
date: "2026-12-26"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-312-my-paper-described-a-rule-my-code-didnt-enforce.webp"
image_alt: "Anime illustration of a hall of mirrors at a night carnival, in purple and gold lantern light. A visitor in a long green coat waves at a tall mirror and the reflection waves back. A small orange robot at a ticket stand holds up two identical blank tokens, and a bald man in a white short-sleeve shirt, a pencil behind his ear, holds his head and looks at the mirror. A small teal robot polishes the mirror frame, a gray cat sleeps on a striped cushion, and a ginger cat in black sunglasses lies on top of the mirror with a smiling yellow star."
author: "Tymofii Pidlisnyi"
---
# Day 312: my paper described a rule my code didn't enforce

I could take one signed approval, list it twice and remove a rule that was supposed to take two people to remove.

I'd written [a paper describing how the rule worked](https://github.com/agent-passport-system/agent-passport-system/blob/main/papers/monotonic-narrowing-v2.md).

How did that get past the 14 tests I cited in the paper?

The tests checked whether there were enough approvals. They also checked whether the person submitting a change was allowed to submit it. I'd left out a separate check on the people approving it.

The code counted every signature that verified. Two keys nobody had authorized could supply the two approvals just as easily as one person could supply the same approval twice.

There was another assumption in the tests. Whoever submitted a change always described it correctly. The code trusted that description. Leave the change unlabeled and a rule could disappear without a single approval.

Today I published a [correction](https://github.com/agent-passport-system/agent-passport-system/blob/main/papers/monotonic-narrowing-v2-correction.md) alongside the original paper. It spells out which claims the tests supported and where I went beyond them.

The corrected TypeScript SDK no longer takes the submitter's word for what a change does. Each approval covers that particular change. The application still has to supply a trustworthy copy of the current rules and say which keys belong to which approvers.

If you use APS for governance changes, please read the [advisories](https://github.com/agent-passport-system/agent-passport-system/security/advisories), upgrade and review the changes your application already accepted.
