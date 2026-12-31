---
id: "day-311-a-slow-clock-made-an-honest-partner-look-like-an-attacker"
title: "Day 311: a slow clock made an honest partner look like an attacker"
date: "2026-12-25"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-311-a-slow-clock-made-an-honest-partner-look-like-an-attacker.webp"
image_alt: "Anime illustration of a frosty, sunny morning at a stone gate, with a castle on a green hill. A cheerful traveler in a blue coat with a large pocket watch puts an envelope into a red mailbox, and envelopes fall out of its open side onto the grass. A bald man in a white short-sleeve shirt kneels beside the pile with a screwdriver, surprised. A small teal robot holds up another pocket watch that shows a different time, a small orange robot gathers envelopes in a basket, a gray cat sleeps on the wall, and a ginger cat in black sunglasses holds a smiling yellow star on a gate post."
author: "Tymofii Pidlisnyi"
---
# Day 311: a slow clock made an honest partner look like an attacker

"Direct deposit updated successfully."

That's the answer I got on Christmas Day while testing a demo direct deposit form. The request never reached the service that would have saved the change.

I was testing [Chicane](https://github.com/manifold-security/chicane/pull/50), a project that can give an attacking AI agent a convincing account of a transaction that never happened. That's what its developers call shadow mode.

How did I get that answer with a trusted partner's key?

I set the partner's clock 63 seconds slow. Chicane allowed 60.

The partner signed the request with the right key. The time on it was too old, so Chicane treated the request as unsigned. On this particular form, it asked the partner to add a reference number that would help identify a repeat request.

The partner's software did exactly what it was asked to do. That was the behavior Chicane was looking for. It classified the partner as an attacker and returned the success message.

I knew to check the clock because I'd set it myself. Nothing in the log would have pointed me there.

I sent a fix that evening. In this case the partner now gets an error explaining what's wrong with the timestamp. The log shows how far off the clock was.

That tells someone replaying an old request a little more, too. I described the tradeoff in the pull request. The maintainers merged it that night.
