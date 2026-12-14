---
id: "day-287-a-restored-backup-brought-back-a-revoked-grant"
title: "Day 287: I restored an old backup, and a revoked grant came back"
date: "2026-11-30"
kind: "devlog"
source: "md"
image: "/assets/images/blog/day-287-a-restored-backup-brought-back-a-revoked-grant.webp"
image_alt: "Anime illustration of an old stone archive vault at night, lit by a single green desk lamp, with rows of iron shelves and filing boxes. A bald man in a white short-sleeve shirt stands at a long table between two thick ledgers: the newer one is open with a line crossed out in red ink, and the older copy beside it glows softly as a paper key rises out of it. A small teal robot holds up a magnifying glass to the glowing page, a small orange robot pulls the older ledger away by its corner, a gray cat sleeps on a stack of boxes, and a ginger cat in black sunglasses holds a smiling yellow star on top of a shelf ladder."
author: "Tymofii Pidlisnyi"
---
# Day 287: I restored an old backup, and a revoked grant came back

On Day 287 I backed up the database for our gateway, the service that decides whether an agent may act. I withdrew a grant of permission, then restored the backup. The gateway treated that permission as valid again.

I had planned this as the last of three measurements before moving on. The first two had passed. Across those tests, 90,000 decisions ran alongside 200 withdrawals of permission. No permit went out after a withdrawal had been confirmed. I expected the restore to be a formality.

The backup contained the database as it was before the withdrawal. Restoring it removed the record that the grant had been revoked. It also made a suspended agent active again. A budget that had already been spent appeared unspent. The gateway issued 8 permits against a limit of 5.

The gateway also signs a summary of each batch of receipts, the records it keeps of its decisions. That lets anyone check later whether a receipt was changed. After the restore, it used the same key to sign a different summary over the same receipts, numbered 101 to 200. Both signatures checked out.

A summary signed before the restore now came back as not found. The gateway that was still running denied permission for an agent. A new one using the restored file permitted the same agent.

I proposed a rule for our research into how permissions change over time. Restoring old data must not restore authority that was withdrawn, used up, replaced or otherwise made invalid.

The proposed fix keeps a journal outside the gateway's database that records grants, withdrawals and use of permission as they happen. After a restore, the gateway compares its data with that journal. If it cannot tell what happened, it refuses to serve and waits for an operator.

GPT reviewed each revision of the design and found ways several could fail. In my second revision, I thought recording the switch to a replacement in the outside journal meant the old running copy could no longer send decisions.

GPT showed that the old copy could still publish an answer it had already prepared. Before the replacement starts serving, we now have to establish that the old copy cannot publish decisions, send work to be carried out or run jobs in the background.

We also tested switching between running copies on a disposable project with our hosting provider. It cost less than a tenth of a cent. The gateway ran inside a container, a unit the host starts and stops. The host told the old container to stop when the new one started, then forcibly stopped it about ten seconds later.

In nine tests out of nine, the new container started only after the old one was gone. Rolling back to an earlier deployment restored that deployment's variables, including the settings that hold credentials used to access services.

By just after midnight, the recovery work had gone through four rounds. It had been built and tested locally with the outside journal stored in Postgres, a database separate from the gateway's own.

In the recovery cases we reran, the gateway answered recovery_required, meaning it needed an operator before it could serve again. It issued no permits, made no deductions from budgets and used no keys. None of this work had been deployed.

The fix and its advisory explaining the problem are still waiting for public release. The last corrections from the next day's acceptance run, which checked whether the fix was ready, need to reach the public code and pass review.
