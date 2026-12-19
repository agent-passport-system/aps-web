---
id: "day-302-testing-the-test"
title: "Day 302: testing the test"
date: "2026-12-16"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-302-testing-the-test.webp"
image_alt: "Anime illustration of a winding mountain road at night under a full moon, lanterns along the switchbacks. Near the bottom, at a small wooden toll gate that is already closed, a gatekeeper in a long coat raises one hand to stop a donkey cart. High above at a lit stone gate, the bald man in a white short-sleeve shirt stands with a clipboard, one hand at his chin, looking down toward the lower gate. A small teal robot holds a lantern beside him, a small orange robot sits on a stone post, a gray cat sleeps on a blanket on a bench, and a ginger cat in black sunglasses holds a smiling yellow star on top of the gate."
author: "Tymofii Pidlisnyi"
---
# Day 302: testing the test

Today an OAuth server did something my conformance cases hadn't accounted for.

Ilja Radusch maintains an OAuth server and has been working with the emerging [OAuth Actor Profile](https://github.com/mcguinness/draft-mcguinness-oauth-actor-profile) specification edited by Karl McGuinness.

The profile addresses a question that will become increasingly important as enterprises introduce AI agents. When an application acts on behalf of a person, how does the receiving service establish which agent is acting?

I developed 38 test cases for the editor's draft.

Three of those cases assumed the server would refuse an unauthorized request at a particular point in the authorization process. Ilja's implementation refused it earlier.

The server behaved correctly. My tests were looking for the decision in the wrong place.

I developed a separate set of cases that evaluates the authorization outcome independently of where the refusal occurs. Ilja ran both sets against his server and [reported the results](https://github.com/mcguinness/draft-mcguinness-oauth-actor-profile/issues/31).

The results established that authorized agents could receive the expected credentials and that requests without the required authority were refused. His run also covered a change in authorization requirements during the process.

There are still two questions for the specification's editors. One concerns the appropriate error response. The other concerns client credentials issued without a user being involved.

Both are useful questions to encounter before implementations begin relying on incompatible interpretations of the specification.

Ilja agreed to have his results recorded in the Agent Authority Conformance Lab, with the implementation revision and the scope of his evaluation. [The record](https://github.com/Agent-Authority-Conformance/aps-conformance-suite/pull/296) is now in the lab.

The runs were performed by Ilja against his own server. The lab has not independently reproduced them.

A written specification tells us what implementations should do. Working with implementers helps us discover whether our interpretation of those requirements is sufficiently precise.
