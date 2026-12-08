---
id: "day-290-the-security-fix-that-would-have-broken-the-build"
title: "Day 290: the security fix that would have broken the build"
date: "2026-12-04"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-290-the-security-fix-that-would-have-broken-the-build.webp"
image_alt: "Anime illustration of a clockmaker's workshop on a rainy afternoon, with rain on the windows, warm lamps and walls of hanging tools. On the workbench an old brass machine sits open with a shiny new gear jammed into it and a small spring popped out. A bald man in a white short-sleeve shirt sits at a side desk writing a letter, beside a sealed envelope addressed with a drawing of a bridge. A small orange robot holds the oversized gear with both hands, a small teal robot carefully puts the old gear back, a gray cat sleeps in a basket of spare parts, and a ginger cat in black sunglasses holds a smiling yellow star on a shelf of clocks."
author: "Tymofii Pidlisnyi"
---
# Day 290: the security fix that would have broken the build

I had been away from development for two days because I'd run out of usage with Claude. When I came back, Dependabot was showing sixteen security alerts.

All of them came from the same library, tar, which unpacks archives. It reaches APS indirectly, through one of our development tools.

There was an apparently simple solution. Force the dependency to the newer version, and the alerts would disappear.

I tried it.

**The alerts would have disappeared, but the build tool stopped working.**

I could have made our security dashboard look better while leaving a broken dependency behind.

Instead, I opened an issue in the upstream cmake-js repository explaining what we had found.

Julian Waller, its maintainer, replied 33 minutes later. Moving to the new version of tar meant dropping support for older versions of Node.js, which meant a major release.

He welcomed a patch, so I prepared one that morning.

Alongside the dependency update, I added a check that compares downloaded archives against their published checksums before extracting them.

For now, the alerts remain open. The maintainer needs time to review the changes and decide when to release them.

I'd rather have a security dashboard that accurately reflects the state of the software than a green one that doesn't.

**Update, December 7:** Julian merged the contribution and released cmake-js 9.0.0. After testing the release and updating our dependency, all 22 affected tar alerts in APS were marked fixed. None were dismissed.
