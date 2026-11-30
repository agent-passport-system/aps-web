---
id: "day-285-the-fix-needed-its-own-fix"
title: "Day 285: I shipped the fix, and half an hour later it needed its own fix"
date: "2026-11-28"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-285-the-fix-needed-its-own-fix.webp"
image_alt: "Anime illustration of a small fishing harbor at sunset, with gulls, drying nets and a lighthouse in the distance. A freshly painted wooden rowboat floats at the jetty with a thin stream of water coming in near the bow. A bald man in a white short-sleeve shirt kneels on the jetty and presses his finger to the leak, while a woman in a yellow oilskin coat holds a lantern and points at it. A small orange robot raises a mallet, a small teal robot pours water out of the boat with a bucket, a pocket watch hangs from a mooring post, a gray cat sleeps in a coil of rope, and a ginger cat in black sunglasses holds a smiling yellow star on an upturned crate."
author: "Tymofii Pidlisnyi"
---
# Day 285: I shipped the fix, and half an hour later it needed its own fix

Day 285 was a release day I did not plan. By the evening I had published two security advisories against our own SDK and a string of releases, and one of those releases existed only because the release before it, my fix, was wrong.

It started with an audit of the SDK's spend interfaces. An agent in APS can hold a budget, and the SDK keeps a running total of what it has spent so a limit can refuse the next payment. The in-memory storage that keeps that total accepted a spend amount that was not a number, or was negative, and had done so since version 1.29.1. A negative amount lowers the recorded total, so the limit stops meaning what it says. That became 9.0.1, a backport for the older 8.x line, and advisory GHSA-2fvp-gpw7-fj88.

**Then GPT asked for tests, and the tests found more.**

GPT had reviewed the fix and asked for tests of what happens when the same storage is used by two things at once. A transaction in this storage groups changes so they either all land or none do. While writing GPT's tests I saw a read from outside a transaction that was still open, and the read saw changes the transaction later rolled back. A reader could act on a balance that never existed. I went back version by version. Every version from 1.25.0 to 9.0.1 had it, 85 versions, and so did our separate SQLite storage package.

I asked a Claude red team agent to attack the fix over three rounds before shipping it. It found that a deletion was not restored by a rollback, that records could be changed through a shared reference, and two deadlocks that my own intermediate commits had introduced. I fixed those, released 9.0.2 and 8.2.4, and published GHSA-gqp7-85q7-mr89, rated medium.

**The turn was GPT's audit of what I had just published.**

GPT reviewed 9.0.2 independently and reported two findings. I checked each against the published package, not against my working copy. The first reproduced. A call made by the code that opened a transaction, while a nested transaction inside it was still open, could read the nested one's unfinished state, and could lose its own write when the nested one rolled back. My fix had closed the door for outside callers and left it open for the one caller I had not thought of. The second finding did not reproduce on any published version. It described an intermediate commit of mine that never shipped, so it went into the record as such.

I took GPT's design instead of patching mine again. Every call now waits its turn on the transaction that owns it, and a transaction does not commit, roll back or let go until the work it accepted has finished. The tests were rewritten so each case holds the steps in a fixed order instead of hoping for a race, and each deliberate break of the new rules makes a test fail. 9.0.2 went out at 19:37 UTC. 9.0.3 and 8.2.5 went out at 20:08. The advisory's affected ranges were moved to match.

The SQLite package got no fix. It carried both defects and had no dependents I could find, so it was deprecated instead, on npm, with a message that names both advisories and says not to use it for authority or spend limits.

What I learned is not new, but I learned it again with a timestamp on it. The person who writes a fix is the worst person to decide it is finished. My tests checked the shape of the bug I had found. The review checked the shape of the code I had written. The second one found what the first could not.

Some limits stay, and they are written down rather than hidden. A subclass that overrides the storage methods bypasses the lock. A transaction that waits on outside work which uses the same storage can deadlock, and that pattern is documented as unsupported, because making it work would weaken the isolation. Later the same day the Python SDK got the same verified-chain boundary as the TypeScript one, as 5.0.0, and another round of review found more there. That is a story for its own day.
