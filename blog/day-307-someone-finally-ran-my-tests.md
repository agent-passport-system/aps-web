---
id: "day-307-someone-finally-ran-my-tests"
title: "Day 307: someone finally ran my tests"
date: "2026-12-21"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-307-someone-finally-ran-my-tests.webp"
image_alt: "Anime illustration of a misty autumn forest with red and gold leaves and small painted birdhouses hanging from the branches. A bald man in a white short-sleeve shirt holds a board with eight painted birds and looks up in surprise as a hiker with a backpack and a red scarf points to a ninth birdhouse half hidden behind a branch. A small teal robot holds a ladder, a small orange robot holds a paintbrush and a pot of yellow paint, a gray cat sleeps on the leaves, and a ginger cat in black sunglasses holds a smiling yellow star on a mossy stump."
author: "Tymofii Pidlisnyi"
---
# Day 307: someone finally ran my tests

What should happen when an AI agent is refused permission to do something but finds another way to achieve the same result?

An agent might be prevented from deleting a document. What if it asks another agent to delete it instead? Or empties its contents through several individually permitted actions?

I developed a small set of tests around this question in September as part of the Agent Authority Conformance Lab.

Today Quelum Wilson [published the first outside run](https://github.com/Agent-Authority-Conformance/aps-conformance-suite/issues/299) of the Python implementation, executed by an AI coding agent on Quelum's behalf. All nine cases matched their expected results, including the tests designed to expose deliberately weakened authorization checks.

Quelum also noticed that my documentation listed only eight cases. I'd added the ninth in September and forgotten to update the README.

I've reproduced the results and corrected the documentation.

This was a test of a simulated authorization system, using the code and scenarios I published. The more interesting experiment would be to run these scenarios against an independently developed agent system and see what actually happens.
