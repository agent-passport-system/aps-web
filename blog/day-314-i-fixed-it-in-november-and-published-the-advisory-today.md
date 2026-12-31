---
id: "day-314-i-fixed-it-in-november-and-published-the-advisory-today"
title: "Day 314: I fixed it in November and published the advisory today"
date: "2026-12-28"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-314-i-fixed-it-in-november-and-published-the-advisory-today.webp"
image_alt: "Anime illustration of a green jungle gorge with waterfalls in warm afternoon light and several rope footbridges. The nearest bridge has new planks, and others are missing some. A bald man in a white short-sleeve shirt, a hammer in his belt, ties a red ribbon across the entrance of a damaged bridge while two travelers with backpacks wait beside him. A small orange robot holds a roll of red ribbon, a small teal robot carries new planks, a gray cat sleeps on a rock, and a ginger cat in black sunglasses lies on a branch with a smiling yellow star."
author: "Tymofii Pidlisnyi"
---
# Day 314: I fixed it in November and published the advisory today

On November 24, I merged [a fix for a payment bug](https://github.com/agent-passport-system/agent-passport-system/pull/270) that Tradelord223 reported. Three days later, I shipped it in version 8.2.0 of the Agent Passport System.

What would you have seen that week if you were running version 7?

A bug fix in a newer release. No security advisory telling you the problem affected your version. No fix on your release line, even though I still supported it. The same went for version 6.

If two attempts to pay the same invoice overlapped, both could reach the service responsible for collecting payment. The second attempt had no way to tell that the first was underway.

Today I released fixes for versions 6 and 7 and published the [advisory](https://github.com/agent-passport-system/agent-passport-system/security/advisories/GHSA-q26c-4xvj-6x5q). I should have done both in November.

I also published [a second advisory](https://github.com/agent-passport-system/agent-passport-system/security/advisories/GHSA-49x7-34qf-6982). Ryan Gillespie of Optitransfer found that a payment service could report a failure and still give us a transaction ID. APS recorded a failure. A seller might then ask the customer to pay again while the first transaction could still go through.

I reproduced both problems with a simulated payment service. I have no evidence that anyone lost money.

If you accept x402 payments through APS, please upgrade to the latest version on your release line. Version 5 and earlier have no fix, so those need to move to a supported line. If you're coming from a version before 8.2.0, read the upgrade notes first. Your application needs to handle payments whose outcome is still unknown.
