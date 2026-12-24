---
id: "day-308-an-approval-without-a-valid-signature"
title: "Day 308: an approval without a valid signature"
date: "2026-12-22"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-308-an-approval-without-a-valid-signature.webp"
image_alt: "Anime illustration of a grand theatre entrance on a rainy night. A visitor in a yellow raincoat cheerfully holds up a completely blank ticket beside a brass and wood ticket gate that shows a green check mark. A bald man in a white short-sleeve shirt kneels at the gate's open side panel with a screwdriver, startled. A small teal robot closes the entrance with a red rope, a small orange robot holds an umbrella, a gray cat sleeps on a velvet stool, and a ginger cat in black sunglasses holds a smiling yellow star on top of the gate."
author: "Tymofii Pidlisnyi"
---
# Day 308: an approval without a valid signature

Stian Skogbrott found a serious vulnerability in the Agent Passport System.

Some actions require approval from an authorized person before an agent can proceed. APS provides a function that evaluates whether the required approvals have been collected.

Stian found that some approval policies could be satisfied without a valid signature from an authorized person.

Investigating his report uncovered another problem. Under certain policies, one person's signature could be counted more than once.

Today I released version 10 of the TypeScript SDK and corrections for four earlier release lines.

Version 10 also changes what a person signs when approving an action. The signature now covers the complete action, the approval policy and its validity period. Applications using the previous signature format need to collect those approvals again.

The affected versions and available fixes are documented in the [public security advisories](https://github.com/agent-passport-system/agent-passport-system/security/advisories).

One of the central questions behind APS is whether an application can establish who authorized an action. It took another researcher examining my own implementation to find that, under certain conditions, it couldn't.

I'm grateful to Stian for finding it.

If your application relies on APS approval policies, please review the advisories, upgrade and revisit earlier decisions made using the affected functions.
