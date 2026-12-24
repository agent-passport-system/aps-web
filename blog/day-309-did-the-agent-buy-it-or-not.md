---
id: "day-309-did-the-agent-buy-it-or-not"
title: "Day 309: did the agent buy it or not?"
date: "2026-12-23"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-309-did-the-agent-buy-it-or-not.webp"
image_alt: "Anime illustration of a seaside lost and found office at golden sunset, with a wall of empty wooden pigeonholes. A traveler with a large backpack points at a small blank tag on the floor, and a bald man in a white short-sleeve shirt bends down from behind the counter to pick it up. A small teal robot holds an open blank ledger, a small orange robot pushes a luggage cart, a gray cat sleeps on an old suitcase, and a ginger cat in black sunglasses holds a smiling yellow star on top of the shelves."
author: "Tymofii Pidlisnyi"
---
# Day 309: did the agent buy it or not?

Imagine asking an AI agent to buy something for you. It sends the request and crashes before receiving an answer.

When the agent restarts, it asks the store what happened. The store no longer has a record of the request.

Should the agent try buying it again?

I've been working on this question with several contributors to the [Personal Agent Protocol](https://github.com/personal-agent-protocol/personal-agent-protocol/issues/148). Today I published an experimental structure for recording approvals, orders and payments, together with a program that reads those records.

Ariel Smoliar tested two recovery scenarios, forcing the agent to restart during each one. When the records were retained, the agent recovered the purchase outcome. When the records had expired, it reported that the outcome was unknown and sought confirmation before attempting another purchase.

Both cases passed, but Ariel found something I'd overlooked.

My program discarded the reason the store gave for a missing record. The agent received the same answer whether the store knew the records had expired or offered no explanation at all.

I've corrected that and added two more test cases.

The distinction matters because it can help an agent decide where to look next. Knowing why a record is missing, however, still doesn't tell us whether the purchase happened.

I'm now waiting to see how the proposal works against Daniel's test store at Scelto.
