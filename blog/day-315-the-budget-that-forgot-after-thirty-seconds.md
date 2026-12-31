---
id: "day-315-the-budget-that-forgot-after-thirty-seconds"
title: "Day 315: the budget that forgot after thirty seconds"
date: "2026-12-29"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-315-the-budget-that-forgot-after-thirty-seconds.webp"
image_alt: "Anime illustration of a tropical beach at sunset. A bald man in a white short-sleeve shirt crouches barefoot at the edge of the water with a stick, while a wave washes away half of the tally marks he made in the sand. He looks toward a boat rental stand with an empty rack, where a small orange robot hands a paddle to a customer in a straw hat. A sailboat is still far out at sea. A small teal robot runs up with a blank board and chalk, a gray cat sleeps in a hammock, and a ginger cat in black sunglasses sits in a beach chair with a smiling yellow star."
author: "Tymofii Pidlisnyi"
---
# Day 315: the budget that forgot after thirty seconds

I gave an agent a $100 spending limit. It reserved all $100. I asked for another $100 and got turned down.

I moved the clock forward 30 seconds and asked again. This time I got it.

What had happened to the first payment in those 30 seconds?

As far as the budget knew, anything was possible.

I was testing the part of the APS TypeScript SDK that tracks spending in memory. By default it stopped counting a reservation after 30 seconds. It had no way to tell whether a payment was still underway.

I told it the first payment had gone through. It returned false and recorded nothing. When I reported the second payment, it recorded $100.

I used a simulated clock and no money changed hands. If both payments had gone through, the agent would have spent $200 and the books would have shown $100.

I repeated the test on 112 published versions. Every one behaved the same way.

Just after midnight I released fixes for all five supported lines and published the [advisory](https://github.com/agent-passport-system/agent-passport-system/security/advisories/GHSA-jrh2-4gv2-77j2).

The application now has to finish each reservation explicitly. Record the spend if it happened. Release the reservation only once you know the payment didn't go through and can't go through later.

That can leave $100 tied up while somebody tracks down a missing payment. Thirty seconds tells me how long I've been waiting. It tells me nothing about where the money went.
