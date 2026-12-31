---
id: "day-313-the-server-that-missed-the-news"
title: "Day 313: the server that missed the news"
date: "2026-12-27"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-313-the-server-that-missed-the-news.webp"
image_alt: "Anime illustration of three wooden huts on three snowy peaks at night under green northern lights. The flags on the two far huts are lowered, and the red flag on the near hut still flies. A bald man in a white short-sleeve shirt and a red scarf climbs the steps to the near hut with a folded flag under his arm and points back at the others. A sleepy small teal robot opens the door with a lantern, a small orange robot pulls a loaded sled, a gray cat sleeps in the window, and a ginger cat in black sunglasses holds a smiling yellow star on the roof."
author: "Tymofii Pidlisnyi"
---
# Day 313: the server that missed the news

I took away a key that could grant people access to a messaging system. Then I signed in with credentials that key had issued.

Two servers knew I'd removed the key. I signed in on the third.

I'd been testing [NATS](https://nats.io/), a messaging system, to answer a question about delegation. When I take away someone's right to give others access, what happens to the people they've already let in?

I started with three servers talking to each other and one user connected to all three. I removed the key and waited for the last server to confirm the change. After that, none of the messages I tried to send got through. Over 20 runs, all 60 connections closed.

Then I switched one server off before I removed the key. I brought it back up on its own. That's when I got in with the old credentials.

About a second after I brought the other two servers back, the third learned about the change and dropped my connection.

That second is easy to misread. I'd configured the servers to exchange updates every two seconds. The example in the NATS documentation uses two minutes. And the time I spent connected while the server was alone is missing from that one second entirely.

I published [the cases and my results](https://github.com/Agent-Authority-Conformance/aps-conformance-suite/pull/306) today. I ran all three servers on one machine. I'd like to hear what someone else sees on theirs.
