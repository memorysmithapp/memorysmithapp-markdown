---
name: Recovery Time Objective
aliases: [RTO, Recovery Time]
tags: [objective, continuity]
type: objective
maturity: evergreen
reviewed: true
scope: payments
runbook: "[[Failing over the payments database]]"
source: Continuity policy 4.2
author: Continuity Engineering
created: 2026-01-12
updated: 2026-03-04
agreed_at: 2026-01-20
---

The **Recovery Time Objective** is how long a service may stay down before the loss stops being operational and starts being contractual. It is agreed with whoever owns the service, never proposed by whoever restores it.

> [!warning] An RTO nobody has exercised is a wish
> Until the failover in [[Failing over the payments database]] has been run against it, the number is a target and not a capability.

```contents
headings:
  depth: 1
tables:
```

# How it is stated

The definition is the one the contract quotes, so it is set the way the contract sets it:

:::{style}
---
font: serif
text: justify
---
Always in wall-clock minutes, from the moment of detection and not from the moment of decision. The gap between those two is where most of the budget goes, which is why [[Exercise 2026-03 · Region loss#Timeline]] measures it separately.

The paired figure is [[Recovery Point Objective|the RPO]], and the two are set together: an aggressive RTO with a loose RPO restores a service quickly to a state nobody wants. ^rto-and-rpo

:::

# What it costs

Availability is what the objective buys, and it is arithmetic before it is engineering, done in the same minutes [the objective is stated in](#how-it-is-stated). For a service of $n$ independent components each with availability $a$, the whole is $a^n$, which is why halving the number of things that must be up beats improving any of them.

The budget for a month is $$B = (1 - A) \times 43200$$ minutes, and an RTO
larger than $B$ means the objective is unreachable in a single incident.[^budget]

What has been spent of it is not written on this page. Every outage is a row of the table `outages`, filled from the incident log, and the block below asks it for the ones of the payments service this year, newest first; the sum under the minutes is the part of the budget already gone:

```table
table: outages
title: Unplanned payment outages of 2026
columns: date, cause, minutes, detected_by
where: service:payments date:2026 -cause:planned
sort: date desc
page: 10
total: minutes
```

The page keeps the question and the table keeps the answers, so the figure is the day's whenever the note is opened, and a planned maintenance window, which the contract does not count, is left out by the filter rather than by whoever reads it.

The objective is stored where the monitor reads it, and that file, not this page, is what an alert compares against:

```json
{
  "service": "payments",
  "rto_minutes": 30,
  "rpo_seconds": 30,
  "measured_from": "detection",
  "agreed_at": "2026-01-20"
}
```

Anything ==agreed above four hours== needs a written waiver, because it stops being a technical target and becomes a commercial one.

%% The 2027 policy revision moves this to two hours. Do not write it here
until it is signed. %%

# What is not read here

- A subject written in the body as #continuity looks like it files this note somewhere. It does not: it is plain text. Subjects live in `tags:` above, and a subject that deserves a page of its own gets a wikilink.
- The policy itself lives at [the continuity policy](https://example.org/policy/4.2), and an external link is never an edge of this notebook: it points at the world.
- `[[Recovery Time Objective]]` written inside code, as it is in this line, is an example and not a link.

Related: [[Recovery Point Objective]], [[Blast radius]].

[^budget]: 43,200 is the minutes of a thirty-day month, which is how the contract counts one. A footnote is the place for a source and an aside like this: it is drawn at the end of the note, and it is never an edge, so a citation here connects this note to nothing.

```properties
keys: scope, agreed_at, source, author
title: Record
print:
  place: end
```
