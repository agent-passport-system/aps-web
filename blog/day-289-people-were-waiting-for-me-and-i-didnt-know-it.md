---
id: "day-289-people-were-waiting-for-me-and-i-didnt-know-it"
title: "Day 289: people were waiting for me, and I didn't know it"
date: "2026-12-02"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-289-people-were-waiting-for-me-and-i-didnt-know-it.webp"
image_alt: "Anime illustration of a small mountain town post office in the late morning, with wooden counters, pigeonholes and sunlight through tall windows. A patient line of visitors holding letters and parcels waits at the counter, and six of them have small red tags on their parcels. A bald man in a white short-sleeve shirt stands behind the counter unrolling a long paper list and checking it against the line. A small teal robot sorts letters into pigeonholes, a small orange robot carries a stack of parcels toward the counter, a gray cat sleeps on the scale, and a ginger cat in black sunglasses holds a smiling yellow star on top of a mail cart."
author: "Tymofii Pidlisnyi"
---
# Day 289: people were waiting for me, and I didn't know it

I spend most of my day at the computer. I work with several AI agents, maintain multiple repositories and take part in discussions across different projects. Yet I was still finding out that someone needed my attention only when I asked.

On Day 289 I finally decided to understand why.

We had been keeping a list of open commitments, but around November 18 we stopped updating it. Contributors were asking questions and waiting for answers. Pull requests had been approved and were sitting there.

The agents had the ability to find all of this. What they didn't have was a reliable process for doing it.

**So we moved the responsibility out of the agents' memory and into code.**

Every morning a script now checks open issues and pull requests across our four GitHub accounts. It works out who needs to act next and compares the result with the response times I've set for us.

A contributor's question should get an answer within a day. An outside pull request should get its first review within two days.

The first run found 98 open items, and six of them were overdue.

Even the script had problems at first. GitHub's search results could arrive late, so commitments disappeared from a run for a while. We changed how the script collects information, and a failed request now leaves a visible warning instead of silently removing items.

Then we worked through the list. Andrii had already addressed everything we had asked of him, and his pull request was simply waiting for us. Another contributor's question had gone unanswered.

I've spent months researching how AI agents keep memory and continuity across long work, and here was a very ordinary example of where it fails in practice.

Having access to information is different from reliably acting on it.

Six overdue commitments is something I can measure. Whether the system prevents the seventh is what I want to find out.
