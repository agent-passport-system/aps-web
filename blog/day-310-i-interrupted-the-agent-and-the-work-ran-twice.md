---
id: "day-310-i-interrupted-the-agent-and-the-work-ran-twice"
title: "Day 310: I interrupted the agent and the work ran twice"
date: "2026-12-24"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-310-i-interrupted-the-agent-and-the-work-ran-twice.webp"
image_alt: "Anime illustration of a snowy town square on Christmas Eve at dusk, with strings of warm lights and small wooden houses. Two identical decorated trees stand side by side, each with the same red bow. A bald man in a white short-sleeve shirt stands between them with one hand raised, looking surprised at a small orange robot on a ladder hanging the last ornament on the second tree. A small teal robot holds an empty box by the first tree, a gray cat sleeps under a blanket on a bench, and a ginger cat in black sunglasses holds a smiling yellow star on a snowy roof."
author: "Tymofii Pidlisnyi"
---
# Day 310: I interrupted the agent and the work ran twice

The first copy of the job was still running when I started the second. If you'd looked at the agent's conversation, you wouldn't have known how the first one turned out.

I was repeating a test I ran in September after reading [a report about OpenClaw](https://github.com/openclaw/openclaw/issues/119222). I gave an agent a tool that kept working even when the agent told it to stop. Then I interrupted the agent halfway through a job.

What would the next agent see when it took over?

In September, the history made the first attempt look like a failure. Today, on the December release, I got a much better answer. The outcome was unknown. The next agent was warned to check before repeating anything that could have consequences.

I wanted to see what would happen if it went ahead anyway. I used a script that always tried again.

Without an interruption, the job ran once. I interrupted three more runs. In all three, the two copies of the job overlapped.

I picked the retry. A model might have followed the warning and checked first. I can't tell you how often it would make that choice.

What surprised me was that even after the first job finished, its result was still missing from the conversation. An agent that took the warning seriously would have to look somewhere else.
