---
id: "day-288-the-new-gateway-stayed-closed-when-two-deployments-overlapped"
title: "Day 288: the new gateway stayed closed when two deployments overlapped"
date: "2026-12-01"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-288-the-new-gateway-stayed-closed-when-two-deployments-overlapped.webp"
image_alt: "Anime illustration of a small railway signal box at sunrise in the countryside, with frost on the fields and a large station clock on the wall whose second hand is just before the twelve. Through the window an old train is pulling away down one track while a new train waits on the other at a red signal. A bald man in a white short-sleeve shirt leans over a wooden desk signing a paper on a clipboard with a fountain pen. A small orange robot holds a lantern by the signal lever, a small teal robot points at the clock, a gray cat sleeps on a coil of cable, and a ginger cat in black sunglasses holds a smiling yellow star on the window sill."
author: "Tymofii Pidlisnyi"
---
# Day 288: the new gateway stayed closed when two deployments overlapped

Before I went to sleep, I asked for all the checks on our gateway, the service that decides whether an agent may act, to be completed overnight. It was about to move to the new design in production. The new copy needed to know when the old one had stopped. It could not establish that by looking at its own stored state.

By morning, the design had passed a rehearsal on a disposable copy of our hosting setup. The run moved to the new version, rolled back to the old one, then moved forward again.

It also found bugs. One had been in production since version 0.5.3. The code counting use against a monthly limit skipped the first day of each month according to UTC, the time standard it used to count days. December 1 was one of those days. That fix went out with the move to the new design.

The gateway now starts by refusing to serve. Before it can answer requests, an operator has to sign a statement recording why the old copy is no longer running.

The gateway runs inside a container, a unit our host starts and stops. At 17:19:28.954 UTC, the old container's log ended with "Stopping Container". One millisecond later, the new container mounted the database volume, making the stored files available to it.

Two readings a little over a minute apart gave the same file hashes, values calculated from the contents to check whether they changed. I signed a statement based on those observations. Then I signed separate permission for the new gateway to take over the database.

That permission was valid for ten minutes. I signed it at 9:34 in the morning, Los Angeles time. The gateway applied it with four seconds left.

The gateway was down for about sixteen minutes. Then it served again. Its authority journal, which records grants, withdrawals and use of permission, was outside its database.

Later that morning, a second deployment started the new container about three seconds before the old one exited. That had not happened in any of the nine tests on the disposable project.

The new container refused to serve. It reported recovery_required, meaning an operator had to authorize recovery, and prior_process_on_other_host, meaning the previous running copy was on another host. It refused everything until I signed a takeover statement recording the overlap.

This was the first real run of that recovery procedure. It happened in production.

A test with a temporary customer account returned a signed decision record. I checked its signature against the gateway's published keys, which let anyone check that a record was signed by the gateway. The signature checked out.

We did not test a permit through a real delegation, where an agent acts with permission granted to it. That test needed an admin key, a credential for administrative access that I hold. I did not use it for a test that morning.

That evening, I also enabled Dependabot alerts, which flag vulnerable software used by our code, for 19 of our own code repositories where they had been off.

Every gateway deployment now waits for an operator's signature before it can serve. The public release still waits for two corrections from the overnight run to reach the public code and pass review.
