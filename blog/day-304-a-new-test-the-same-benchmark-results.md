---
id: "day-304-a-new-test-the-same-benchmark-results"
title: "Day 304: a new test, the same benchmark results"
date: "2026-12-18"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-304-a-new-test-the-same-benchmark-results.webp"
image_alt: "Anime illustration of a sunny glass-roofed workshop with a model railway test layout of five parallel tracks, each with a small signal and a small engine of a different color. The bald man in a white short-sleeve shirt kneels at the edge of the layout and sets a small wooden test block on a track, watching the signals, most of which show green. A scholar with glasses in a tweed jacket stands behind the layout writing in a notebook. A small teal robot holds a stopwatch, a small orange robot carries a box of wooden blocks, a gray cat sleeps on a sunny windowsill, and a ginger cat in black sunglasses holds a smiling yellow star on a high shelf."
author: "Tymofii Pidlisnyi"
---
# Day 304: a new test, the same benchmark results

Today I reproduced an academic benchmark, extended it with a new evaluation case and sent the results back to its authors.

Yannis Tzitzikas and Grigorios Tsagkatakis published [GovBench](https://github.com/YannisTzitzikas/tame-agents/tree/main/govbench), a benchmark for evaluating contract-based governance of AI agents.

I contacted Yannis about comparing GovBench with the authority lifecycle cases we've developed through Agent Passport System. He invited me to proceed.

I began by reproducing the published results. All five built-in systems produced the same scorecard reported for GovBench 0.3.

Then I compared the benchmark with our existing conformance cases.

There was considerable overlap in approval validity, replay protection and agent suspension. I identified four additional scenarios that could extend the evaluation of authority changes during agent operation.

One fit the existing benchmark harness. The other three would require extensions to it.

I ran the compatible case across all five built-in systems. The reference system produced the expected refusal. The new episode did not distinguish the five systems any further than the existing benchmark already did.

That tells us something useful about the scope of the benchmark. Its existing cases already detect the relevant differences between these five implementations.

The additional case could still serve as a regression test for systems that handle previously granted approvals differently.

Two interesting questions remain for the authors. Should an approval depend on the approver's authority when it is granted or when it is used? Should suspending an agent also suspend the agents it delegated work to?

I sent Yannis and Grigorios the comparative analysis, the candidate cases and their generation script.

I'm increasingly interested in this kind of collaboration between academic research and open conformance work. Researchers develop evaluation methods. Implementers encounter additional behaviors. Each can contribute something the other hasn't yet considered.

Today was a good example.
