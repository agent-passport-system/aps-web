---
id: "day-298-the-experiment-i-had-to-protect-from-myself"
title: "Day 298: the experiment I had to protect from myself"
date: "2026-12-12"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-298-the-experiment-i-had-to-protect-from-myself.webp"
image_alt: "Anime illustration of a misty birch forest at dawn, with pink light through the trees, ferns and a small stream. In a clearing, a field recording microphone stands on a tripod next to a glowing hourglass inside a rope circle. A bald man in a white short-sleeve shirt kneels and closes the rope with a small padlock. Outside the circle a small teal robot sits beside a little radio and a small orange robot sits very still, a gray cat sleeps on a mossy stump, and a ginger cat in black sunglasses holds a smiling yellow star on a low branch."
author: "Tymofii Pidlisnyi"
---
# Day 298: the experiment I had to protect from myself

My benchmark was supposed to take about ninety minutes. It took fifteen hours.

The previous evening I had started the first full timing experiment for the APS SDK on my MacBook. The procedure was fairly simple. Run a calibration, perform five timing repetitions and analyze the results.

When I checked the machine's power log today, I found out what had happened. At 10:13 last night, the laptop went to sleep. For most of the night and the following morning, it woke only briefly. The timing processes finished at those wake moments.

Whatever numbers the benchmark had produced, I could no longer trust them to describe the performance of our SDK.

Then I discovered a second problem. Around 12:30 in the afternoon, I had started my usual working session while the final timing processes were still running. For approximately twenty minutes, my own tools were competing with the experiment for the machine's resources.

I had become one of the variables I was supposed to control.

There was a tempting solution. Identify which timing repetitions appeared unaffected, discard the questionable ones and calculate something from what remained. After all, I had already spent a night waiting for this experiment.

The problem with that approach is deciding what constitutes an acceptable result after the experiment has happened. Once I have seen the measurements, I might have reasons to prefer keeping some of them over others. Even without deliberately manipulating anything, I could introduce my expectations into the analysis.

I marked the entire first round as disturbed and kept its logs.

The immediate technical problem was preventing the laptop from sleeping and preventing my daily work from interfering with the next round.

I built a wrapper that controls how the benchmark starts. It checks that the laptop is connected to power and that the lid is open. It keeps the machine awake while the experiment runs. My regular tools for collecting GitHub activity, building the operations queue and gathering project state also need permission to run.

GPT found a hole in my first implementation.

The tools checked whether a benchmark was running before starting their work. The benchmark could still begin in the small interval between that check and the tool actually starting. Both processes could believe they had permission to use the machine.

We replaced that arrangement with a lock enforced by the operating system. Regular tools hold a shared lock while they work. The benchmark requires exclusive access. If a participating tool is already running, the benchmark waits. If the benchmark owns the lock, those tools cannot start.

The second round never reached the measurement stage. It was waiting for the machine to become quiet when I cancelled it to introduce the corrected locking mechanism. Its logs stayed in the research record alongside the first round.

Before starting the third round, I needed to answer a more difficult question. How would I determine whether this experiment had been disturbed?

I wrote the criteria down before collecting any measurements and recorded the file's hash. Any sleep event during a timing interval would invalidate that interval. Another process consuming the equivalent of a full CPU core across two consecutive samples, taken thirty seconds apart, would also count as a disturbance.

GPT pointed out that this sampling method could miss a short burst of activity between observations. We also agreed that a gap in the monitoring data would leave the corresponding interval unverified. Missing evidence of a disturbance cannot establish that none occurred.

These qualifications matter because the lock controls our own participating tools. It does not control every process on the computer. The monitoring gives us additional evidence about the conditions under which the benchmark ran, within the limits of what it can observe.

The third round began at 6 PM Los Angeles time and finished eighty-one minutes later. I ran no commands on the Mac during that period.

Earlier today I applied a similar approach to a smaller experiment involving x402 payments. Before running a negative control with test keys and a simulated ledger, I recorded what I expected to observe.

Most of those predictions held. One did not. I had assumed that the payment block under examination contained the amount. It didn't. The published research package includes that incorrect prediction alongside the successful ones.

I am finding this practice increasingly useful when working with language models. Their ability to explain a result after observing it is remarkable. Asking them to commit to an expectation beforehand gives me a different way to assess their reasoning, including where their assumptions turn out to be wrong.

The third benchmark round has now finished without a recorded disturbance under our agreed criteria.

The timing results are still unopened. Before reading them, I want to settle how we will analyze them, which comparisons we will make and what conclusions those measurements can support.

I already know how long the experiment took. The interesting part is finding out what it measured.
