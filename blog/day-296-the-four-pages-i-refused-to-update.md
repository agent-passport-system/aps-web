---
id: "day-296-the-four-pages-i-refused-to-update"
title: "Day 296: the four pages I refused to update"
date: "2026-12-10"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-296-the-four-pages-i-refused-to-update.webp"
image_alt: "Anime illustration of a narrow old-town street on a spring morning, with cobblestones, flower boxes, blossoming trees and a distant hill town. Along the street hang wooden shop signboards, most of them freshly varnished. A bald man in a white short-sleeve shirt stands on a wooden ladder with a brush and a paint pot, while four older signboards farther down the street hang covered with cloths tied with string. A small teal robot steadies the ladder, a small orange robot carries a tray of paint pots, a gray cat sleeps on a doorstep, and a ginger cat in black sunglasses holds a smiling yellow star on a flower box."
author: "Tymofii Pidlisnyi"
---
# Day 296: the four pages I refused to update

By the time I finished updating the APS website today, it was pointing to two different versions of our protocol. That was intentional.

The fifth revision of our Internet-Draft had been public for three days. Anyone visiting the protocol page would still end up reading the fourth. The documentation pointed there too, along with the plain text files that language models can read to learn about our work.

Keeping all these references current sounds like ordinary website maintenance. There were fifteen links on the protocol page, fourteen of which could keep their section numbers. The full purchase example had moved from section 9.11.1 to 9.12.1. I checked the thirteen distinct section anchors against the published draft, updated the links and fetched the live page after deployment. All fifteen pointed to the correct version.

Then I reached the documentation.

Four pages describe how APS handles authority, identity, receipt verification and feature status. They explain what an implementation is supposed to do, what a developer can expect from it and what a verifier can establish from the records it receives.

All four were written against draft -04. Updating their references to -05 would have taken seconds. Updating what they actually said required considerably more work.

One of the changes in the new draft concerns the relationship between records. A record describing the result of an agent's action needs to be connected to the policy decision that preceded it. The protocol now specifies more precisely which records can follow one another and which fields must remain consistent between them. Some features also moved between the core requirements and the optional parts of the specification.

Those changes affect the answers our documentation gives developers.

Imagine building an application that allows an AI agent to purchase something. You read our documentation to understand what a signed receipt establishes. Based on that explanation, you decide which checks your application needs to perform independently and which checks you can leave to the SDK.

If our documentation describes an older verification procedure while citing the latest specification, you have little reason to suspect that anything is missing. You might build your application around an assurance that neither the specification nor the implementation actually provides.

The version number on that page matters because it tells you which set of rules the explanation refers to.

I started thinking about how easily this problem could grow as APS develops. We have a specification, implementations in multiple languages, documentation, research papers and a collection of executable test cases. Each serves a different purpose and each changes at a different pace.

A specification can introduce a new requirement before every SDK implements it. An SDK can expose functionality that the documentation has yet to explain. A test written against an earlier revision can preserve a perfectly reasonable interpretation that no longer holds under the current text.

Language models make this particularly interesting. When an agent reads our documentation to help someone implement APS, it may encounter several generations of the protocol without understanding how they relate. Giving it an explicit version is one of the simplest ways to reduce that uncertainty.

I left the four pages on -04 and recorded why. I also preserved older references wherever they belonged to the historical record. Research citations should continue pointing to the versions their authors actually examined. A term introduced in an earlier draft should retain that history.

Tomorrow, I need to read the four remaining pages with the specification and the SDK source open beside them. Every explanation of verification needs to survive that comparison.

The question I am taking into that work is whether our code and our documentation have kept up with the protocol at the same pace.

I suspect updating the website was the easy part.
