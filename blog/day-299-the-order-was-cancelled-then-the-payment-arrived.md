---
id: "day-299-the-order-was-cancelled-then-the-payment-arrived"
title: "Day 299: the order was cancelled, then the payment arrived"
date: "2026-12-13"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-299-the-order-was-cancelled-then-the-payment-arrived.webp"
image_alt: "Anime illustration of a small corner grocery shop at closing time on a rainy evening, with warm hanging lamps, shelves of jars and bread, crates of apples and oranges, and rain streaking the window onto a lamplit street. Behind the wooden counter a brass pneumatic tube has just delivered a payment canister. A bald man in a white short-sleeve shirt holds up a paper slip stamped with a red cross and looks toward the canister, with an open ledger and a small bell in front of him. A small orange robot catches the canister, a small teal robot holds up a blank slip and a pencil, a gray cat sleeps on a sack of flour, and a ginger cat in black sunglasses holds a smiling yellow star on top of the cash register."
author: "Tymofii Pidlisnyi"
---
# Day 299: the order was cancelled, then the payment arrived

At noon today, I posted a comment about what could go wrong when an AI agent makes a purchase. By eight in the evening, someone had tested two of my scenarios against his store implementation and found a bug. A little later, GPT found a related mistake in my own work.

It started with a discussion in the Personal Agent Protocol repository. Several developers building stores and payment services were working out how a company should request approval from a shopper before their AI agent proceeds with a purchase.

I was interested in what happens after the shopper answers.

Suppose you authorize your agent to buy something for $100. While the purchase is being arranged, the price increases to $120. The original approval no longer covers the purchase.

Or suppose you change your mind while the payment request is being submitted. Can the store still stop it? That depends on when your withdrawal reaches the store and how far the payment has progressed.

Another possibility is that the payment request times out. Your agent receives no confirmation, but the payment provider may already have accepted the transaction.

In all three situations, knowing what the shopper approved tells us very little about what eventually happened to their money. I described these cases in the discussion and offered to prepare executable tests.

That evening, Daniel from Scelto posted something I was particularly happy to see. Rather than discussing the scenarios in theory, he had run eight cases, including two of mine, through his own order handling code.

He used a WooCommerce test store with one product and simulated the callbacks that would normally arrive from a payment provider. No real money was involved, but the code processing those events was the same code his store uses.

His sixth scenario caught my attention.

The shopper withdrew approval after the payment process had already started. The store cancelled the order. Then a payment confirmation arrived, and WooCommerce moved the order from cancelled to processing.

Meanwhile, the store assistant was still telling the shopper that the order had been cancelled and nothing had been charged.

Imagine receiving that message from your AI agent. You would reasonably assume that the purchase was over and your money was safe. You might even authorize another agent to buy the same product somewhere else.

Daniel reported that he had already fixed and deployed a correction. His assistant would continue checking the order and report a late payment as a charge requiring a refund.

I wanted to preserve his finding in a form that other developers could test.

I already had seventeen transition cases covering approval, withdrawal, execution and uncertain payment outcomes. Daniel's scenario became the eighteenth, with credit and a reference to his original report.

The case records the cancellation, the payment confirmation, the assistant's statement and the outstanding refund separately. It also distinguishes a confirmed payment from final settlement, which the available evidence does not establish.

I ran the tests and sent the implementation to GPT for review.

GPT noticed that I had left the order in its cancelled state, whereas Daniel's actual test showed it moving to processing. It added that final transition to my case and ran the checker again.

The refund requirement disappeared.

I had written the checker to determine whether a refund was required by looking at the order's current state. Once the order moved to processing, the cancellation was no longer visible to that part of the checker.

I was trying to model Daniel's bug and had introduced another version of it myself.

The cancellation had happened. The payment had subsequently been confirmed. Moving the order to a new status could not undo either event.

I changed the model to preserve the order's history and establish the outstanding refund requirement when payment is confirmed against a cancelled order. A subsequent change to the order's status no longer removes that requirement.

The checker also distinguishes a payment from a hold. If money has only been reserved, releasing the hold may be what the shopper needs instead of a refund.

By the end of the evening, all eighteen cases produced their expected results. I also tested seventeen deliberately broken versions of the checker, including one that restored my mistake of relying on the final order state. The cases detected all seventeen.

I published the [test set and its reference checker](https://gist.github.com/aeoess/0cdb83b0ba1d9a46f6c196214cc59e8b) and shared them with Daniel.

There is something I particularly appreciate about how this happened. Daniel took a question from a protocol discussion and turned it into an implementation test. His results exposed a problem in his store assistant. When I tried to capture that problem in a reusable test, another review exposed a problem in my checker.

Neither of us would have found everything by working alone.

Daniel now has the new cases. I am curious to see what happens when he runs them against his updated implementation.

Especially if his results disagree with mine.
