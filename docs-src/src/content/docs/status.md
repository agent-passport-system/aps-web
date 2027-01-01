---
title: Status and conformance
description: How the SDK import paths, SDK maturity labels, the draft's Core and Candidate status, conformance classes and corpus evidence relate, and how to run the conformance corpus.
---

APS uses several status labels, and each answers a different question. None of them implies another.

## The axes

| Axis | Labels | What it answers | Where it is defined |
| --- | --- | --- | --- |
| Package entry point | `agent-passport-system` (root) and `agent-passport-system/core` | Which functions an import reaches. `/core` is a curated set of 25 older functions, and three of them throw in 10.0.5 | The package `exports` map |
| SDK maturity | Canonical, Production-Extension, Experimental | How stable an SDK surface is expected to be | [Status labels](/docs/evidence/#status-labels) |
| Draft normative status | Core, Candidate | Whether a requirement binds every implementation of a conformance class, or only one that claims an opt-in feature | `draft-pidlisnyi-aps-06` section 13.3 |
| Conformance class | Authority issuer, Delegation verifier, Lifecycle and status verifier, Receipt verifier, Enforcement boundary, Profile implementation, Protocol adapter | Which obligations a claim covers | Draft section 13.1 |
| Corpus evidence | Per-vector results, Mode A and Mode B, author-produced and independent | Who ran which vectors with which implementation | The conformance corpus |

A curated import is not the draft's Core. An SDK label of Canonical is not a statement that a surface meets a draft requirement. A passing corpus run is not a deployment.

## Core and Candidate

In draft -06, Core means a requirement is mandatory for an implementation that claims the conformance class it applies to. Candidate means the requirement belongs to an opt-in feature. It is normative for an implementation that claims that feature, and is not part of APS Core conformance. Candidate is not weaker language, not a lower grade of Core, and not a promise of promotion.

The Candidate features an implementation can claim in -06 are the revocation record format of section 4.5.2, the evidence model of sections 2.3 and 2.4, the profile model of section 6 apart from two Core exceptions in section 6.1, the lifecycle continuity rules of section 8.2 outside the propositions that restate core requirements, each lifecycle mechanism of section 8.3 as its own feature, including Requirements Held in Side Records (section 8.3.9), the decision to effect model of section 9, and the adapter contracts of section 11.4. A claim takes the form "APS Core in the named classes, plus named features". A claim that names no feature is a claim of APS Core alone.

Three placements matter for any claim.

- The admission obligations of section 5.3, and the values, reversibility and reputation checks of section 5 at admission, are Core for the Enforcement boundary class, which draft -05 changed. An implementation that met that class under -04 does not meet it until it carries them, and no released package does, as [Authority and revocation](/docs/authority/#implementation-status) records.
- The per-vector result rules of section 13.5 are a Core document requirement of every claim. In -04 they were also labelled a Candidate feature.
- The claim rules of sections 13.1 and 13.4 bind every claim, whatever classes and features it names.

The conformance classes are not a maturity ladder and are not ordered. A claim names its classes and must not present one class as covering another.

## What a claim states

Section 13.4 lists what a conformance claim carries: the implementation by repository and commit or package and version, the classes claimed, the requirement identifiers claimed and the revision each was tested against, the corpus tag or commit, one result per vector, the commands run with their uncut output, the environment, who ran it and whether that party authored the vectors, the claim inputs or the implementation, and every profile the implementation holds. New in draft -05, a claim also names the profiles it applied, meaning those a finding in the run depends on, and the output it cites carries no finding of a profile it does not name. A claim is a record of what one party observed. It is not a verdict of the draft, the corpus or anyone else, and a later claim is appended rather than replacing an earlier one.

Section 13.5 allows exactly three results per vector. `pass` means the implementation reached the declared outcome, and for a negative vector for the declared reason. `fail` means it reached a different outcome or the right outcome for a different reason. `not_supported` means it has no surface on which the vector's question can be asked. A claim must not report `not_supported` as `pass`, must not report a result for a vector it neither ran nor assessed, and must not present a count of `not_supported` results as a coverage score or a comparison between implementations.

These are document requirements on a claim. No released package emits a per-vector result record, and no machine-readable claim format is defined.

## The draft

`draft-pidlisnyi-aps-06` was submitted as an individual Internet-Draft. It is not an IETF standard and has no standing in the IETF standards process. Its status is on the [Datatracker](https://datatracker.ietf.org/doc/draft-pidlisnyi-aps/).

## Verify your implementation

The APS corpus in the Agent Authority Conformance lab holds byte-level vectors, verifier adapters and run reports. At commit `db8af3c`:

```bash
npm ci --include=dev && npm test
```

That run, on a clone of the corpus at that commit with Node.js 24 on 1 January 2027, exited 0 for both commands and ended with:

```text
PASSED: reference-boundary matched every presentation, every defective policy matched its declared categories
```

What the corpus README states about that run: after dependencies are installed it makes no network calls, exit 0 means every APS-native vector passed, and external-system families under `fixtures/cross-stack/` are not executed by `npm test`. Each of those declares its own reproduction commands.

To report a run, the README asks for the verbatim output in a run report issue or committed under `interop/`, and `docs/RUN-REPORT.md` describes a report for vectors run with your own implementation. Record the corpus commit, your implementation and its version, the family and profile you ran, and each vector's result, including the axes you do not support.

The corpus labels each record by who ran what: Mode A is a reproduction with the corpus's own runner, Mode B is a recomputation with another implementation, and each is either author-produced or independent.

## What a passing run does not establish

From draft section 13.6: a passing run shows that a boundary implementing the reading under test reaches a stated verdict on stated bytes, and that the named defective boundaries diverge on exactly their declared sets. It does not show that the reading is the correct one. It does not show that the reference runners are independent implementations, since both were written for the corpus by the draft's author. It does not show adoption, endorsement or production use by anyone whose artifacts the corpus carries.

The corpus README adds that the corpus is not a normative specification, not a substitute for the SDK's own test suite, and not a validator of an implementation's API surface.
