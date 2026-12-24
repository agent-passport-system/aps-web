---
id: "day-306-two-verifiers-agreed-until-the-twentieth-test"
title: "Day 306: two verifiers agreed until the twentieth test"
date: "2026-12-20"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-306-two-verifiers-agreed-until-the-twentieth-test.webp"
image_alt: "Anime illustration of a sunny seaside market with two cake stalls side by side under striped awnings. A bald man in a white short-sleeve shirt and a laughing baker with curly dark hair and a green apron each hold up a layer cake that has slumped to the same side in the same way, with an open recipe book between them. A small orange robot in an apron holds a whisk, a small teal robot carries cake tins, a gray cat sleeps under the counter, and a ginger cat in black sunglasses lies on an awning with a smiling yellow star."
author: "Tymofii Pidlisnyi"
---
# Day 306: two verifiers agreed until the twentieth test

In November I built my own implementation of a verifier for VAID, a specification for signed credentials that describe an AI agent and what it is permitted to do.

My implementation agreed with all 18 published test cases. I sent the maintainers at Solara Associates [five questions](https://github.com/solara-associates/vaid/issues/177) about details I couldn't resolve from the specification.

One concerned the order of verification. If a credential has an invalid signature and contains an unrecognized permission, which problem should the verifier report?

The specification gave two different answers. The maintainers clarified that the signature must be checked first. When they examined their own implementation, they discovered it was making the same mistake as mine.

They added a twentieth test case. My original verifier failed it.

Both implementations rejected the credential, but both gave the wrong reason. After the corrections, they agreed on all 20 cases.

I've published [both versions of my results](https://github.com/Agent-Authority-Conformance/aps-conformance-suite/pull/298) alongside the original November evaluation.

Two separately written implementations can agree on every existing test and still share the same mistake.

I'd now like to see someone who wrote neither implementation repeat the evaluation.
