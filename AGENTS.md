# AGENTS.md

How an agent works in this repository. `.claude/CLAUDE.md` imports this file, so it is loaded whole in every session and every sub-agent: it stays short and points at sections of the other documents instead of repeating them.

## 1. Identity

- **Name:** `memorysmithapp-markdown`.
- **Purpose:** the MemorySmith Markdown Specification — the notation MemorySmith notebooks are written in — and a React renderer that draws a note as MemorySmith does, as two npm packages under `@memorysmithapp`.
- **Organisation:** [`memorysmithapp`](https://github.com/memorysmithapp).
- **Licence:** MIT, public repository.
- **Version:** the `version` field of the root `package.json`, and nowhere else.

## 2. Reading map

Read in this order; open a document at the section that answers the question in hand, not whole.

| Question | Where |
|---|---|
| What is this and how do I start? | [`README.md`](README.md) |
| What does the product solve and deliver, and under which rule? | [`PRD.md`](docs/PRD.md), the rules in [§7](docs/PRD.md#7-features-and-rules) |
| How is it organised, and why? | [`ARCHITECTURE.md`](docs/ARCHITECTURE.md), the invariants in [§3](docs/ARCHITECTURE.md#3-invariants-and-their-mechanisms), the decisions in [§6](docs/ARCHITECTURE.md#6-architecture-decision-records) |
| How does a change travel to `main` and to a release? | [`SDLC.md`](docs/SDLC.md) |
| What changed, and when? | [`CHANGELOG.md`](CHANGELOG.md) and the git history |
| What is planned, undecided or at risk? | The issues and milestones on GitHub, never a document |

## 3. Writing map

Each fact has one home. When a paragraph seems to fit two documents it goes into exactly one, and the other references it by section.

| The paragraph says… | It belongs to… |
|---|---|
| What the product solves, for whom, a business rule, a term of the ubiquitous language, a quality requirement | `PRD.md` |
| How the code or the repository is organised, a dependency, an integration, the mechanism of an invariant, a technical decision and its reason | `ARCHITECTURE.md` (a decision becomes an ADR) |
| How a change reaches `main` or a release: issues, branches, commits, PRs, review, versioning, rollback | `SDLC.md` |
| How to install, run or start using it | `README.md` |
| A rule an agent must not break, a verified command, the checklist before done | `AGENTS.md`, one line pointing at the home of its reason |
| What changed in a version | `CHANGELOG.md` |
| **Boundary:** "this changes the code" | `ARCHITECTURE.md`, even when it also changes how work flows |
| **Boundary:** "this changes the path to `main`" | `SDLC.md`, even when a workflow file implements it |
| **Boundary:** "this is why we chose it" | The ADR in `ARCHITECTURE.md`; `PRD.md` states the rule, not the history |
| **Boundary:** a rule that holds and is enforced | The rule in `PRD.md`, its enforcement in `ARCHITECTURE.md`, its one-line limit or invariant here |
| **Last row, absolute:** a hypothesis, the roadmap, an open risk, an undecided question, anything about the future | An issue, never a document |

## 4. Limits

One line each; the reason lives where the link points.

- `main` is protected: every change reaches it through a pull request. Never push to `main`; never use `--admin`, *Bypass rules*, `--no-verify` or an equivalent ([SDLC §1](docs/SDLC.md#1-the-life-cycle-of-a-change)).
- A blocked merge means **stop and report**, never work around it ([SDLC §7](docs/SDLC.md#7-a-blocked-merge)).
- An issue before implementing. An opinion asked for, or "open the issue", means register and ask; implement only on an explicit go-ahead from the owner, which puts the issue in a milestone ([SDLC §2](docs/SDLC.md#2-issues-and-milestones)).
- A security finding, a vulnerability `pnpm audit` reports included, is a draft private Security Advisory, never an issue, a pull request, a commit message or a document; its fix goes under `Security` in `CHANGELOG.md`, citing neither, and the advisory is closed, not published, once a released version carries it ([SDLC §2.1](docs/SDLC.md#21-security-findings)).
- A cycle is planned from every open issue: review them with the owner before the work starts, say which ones touch it and recommend including them; leaving one out, or moving it to a later version, is the owner's decision with a reason ([SDLC §2](docs/SDLC.md#2-issues-and-milestones)).
- Each repository stands on its own: a problem found in another repository is registered there, as one issue, with no sub-issues elsewhere; comparing with the template is this repository's own decision ([SDLC §2](docs/SDLC.md#2-issues-and-milestones)).
- Anything the packages publish, and every script and workflow, lands on the `release/vX.Y.Z` of its issue's milestone, never on `main` from a `feat/` or `fix/` branch ([SDLC §3](docs/SDLC.md#3-branches)).
- A workflow that delivers to staging or another environment — here, a pre-release of the packages on npm — is dispatched only on the owner's go-ahead in the session; a go-ahead to implement is not one to deliver, and pushing a branch needs none ([SDLC §8](docs/SDLC.md#8-tests-and-review)).
- Nobody tags by hand: tags and Releases are written by the release workflow ([SDLC §10](docs/SDLC.md#10-release)).
- A document never describes the future: if it is in a document, it is true now ([SDLC §2](docs/SDLC.md#2-issues-and-milestones)).
- No version notes, revision dates or "internal document" footers inside documents; history lives in `CHANGELOG.md` and git ([SDLC §4](docs/SDLC.md#4-commits)).
- Everything is written in American English (en-US): documents, code, comments, commits, branches, issue and PR text.
- Create or delete a GitHub repository, or change a ruleset or a branch protection, only with the owner's go-ahead in the session.

## 5. Invariants

- **INV-01** The version has exactly one home, the root `package.json`, and `CHANGELOG.md` agrees with it ([mechanism](docs/ARCHITECTURE.md#inv-01-the-version-has-one-home)).
- **INV-02** `.claude/CLAUDE.md` is exactly `@../AGENTS.md` and nothing else, and no `CLAUDE.md` sits at the root ([mechanism](docs/ARCHITECTURE.md#inv-02-claudemd-is-only-the-import)).
- **INV-03** `main` changes only through a pull request, merged by a maintainer ([mechanism](docs/ARCHITECTURE.md#inv-03-main-changes-only-through-a-pull-request)).
- **INV-04** Only the release workflow writes a tag, and a version names one commit ([mechanism](docs/ARCHITECTURE.md#inv-04-only-the-release-workflow-writes-a-tag)).
- **INV-05** The documents keep their form: the changelog's format, links and anchors that resolve, no version footers ([mechanism](docs/ARCHITECTURE.md#inv-05-the-documents-keep-their-form)).

## 6. Verified commands

Each command with the directory it runs in, what it does, and the date somebody last ran it and saw it work. A command nobody ran is never listed.

| Command | Run in | What it does | Last verified |
|---|---|---|---|
| `scripts/setup-repo.sh <owner>/<repo> "<description>" <topic>[,<topic>...]` | The root | Applies the description, topics, merge options, wiki and discussions off, private vulnerability reporting on, the ruleset `main`, write for the teams `maintainers` and `contributors`, and the branch protection of `main`; idempotent | 2026-12-16, against this repository: once with everything in place, private vulnerability reporting included, and once with the reporting turned off for the test, which it turned on again |
| `pnpm install` | The root | Installs the workspace from `pnpm-lock.yaml` | 2026-10-12 |
| `pnpm -r build` | The root | Builds every package into its `dist/` | 2026-12-16 |
| `pnpm -r typecheck` | The root | Type-checks every package, sources and tests | 2026-12-16, under Vitest 4.1.12 |
| `node scripts/pack-check.mjs` | The root, after the build | Compares what `npm pack --dry-run` packs for each published package with what it is meant to ship, and fails when two packed files differ only in case | 2026-11-16, under npm 11.21.2 and npm 12.2.2 |
| `node scripts/publish.mjs <action> <tag> --dry-run` | The root, after the build | Decides what *Release* would publish to npm for that action and tag, packs it and asks npm for a dry run; sends nothing | 2026-10-12 |
| `node scripts/close-milestone.mjs <tag>` | The root, with `gh` signed in | What *Release* does to the milestone named `<tag>` once the version is published: closes it, or leaves it open and names the open issues and pull requests it holds, or says no milestone has the name; writes the line to `$GITHUB_STEP_SUMMARY` when set | 2026-11-16, read-only: `v0.10.2` closed already, `v0.11.0` kept open naming its four issues, `v9.9.9` none |
| `pnpm run quality` | The root | Runs the checks of the workflow *Quality* ([SDLC §8](docs/SDLC.md#8-tests-and-review)); exit 1 and the failing lines when one fails | 2026-12-16 |
| `pnpm test` | The root | Runs the tests of the checks, each against a deliberate violation, then builds the packages and runs every package's tests | 2026-12-16, under Vitest 4.1.12 |
| `pnpm --filter <package> test` | The root | Runs one package's tests | 2026-10-12 |
| `pnpm --filter playground compare` | The root | Draws every note of the demonstration notebooks with MemorySmith's own component at `4b67c7e` and with the renderer, in two themes and two widths, and compares the images; the first run clones and installs MemorySmith into `playground/compare/.memorysmith` (or uses `MEMORYSMITH_CHECKOUT`), and Chromium needs its system libraries (`npx playwright install --with-deps chromium`); exit 1 on an unexplained difference | 2026-11-11, 132 pairs: 80 identical and 52 deliberate |
| `node scripts/prism-grammars.mjs` | `packages/markdown-renderer/` | Writes `src/prism-grammars.ts`, every grammar the installed `refractor` carries with its aliases, readable name and loader; run when `refractor` is upgraded | 2026-10-15 |
| `node fixtures/make-files.mjs` | `playground/`, with Chromium installed for Playwright | Makes the playground's sixteen sample files into `fixtures/files/` and their attributes into `fixtures/files.json`; MP3, Ogg and QuickTime carry another format's bytes, as their descriptions say | 2026-10-15 |
| `pnpm --filter playground dev` | The root, after `pnpm -r build` | Serves the playground at `http://localhost:5173/`: any note of the notebooks, drawn by the renderer, at `/notes/<slug>/<path>` with `?theme=<name>` (`default`, `sepia`, `docs`, `terminal`), `?scheme=dark`, `?lang=pt`, `?save=slow`, `fail`, `random`, `alert` or `refuse` (with `&delay=<ms>`), `?editable=0`, `?button=label` or `responsive`, `?host=unstable`, `?print=1` or `?print=appendices` (the tables as appendices at the end), `?font=`, `?headings=`, `?text=`, `?tables=` and `?numbering=` (the notebook's style), `?contents=start`, `end` or `print` (the notebook's contents), `?properties=end`, `print` or `hidden` (how the notebook draws the properties) and `?bare=1`; the switch at the top right of a note edits it, the toolbar's last button shows its Markdown, and `?save=` applies to edits as to ticks, `alert` and `refuse` giving an edit's save the host's notice and its choices, a file attached under a simulated save reporting its parts, and `refuse` refusing it with a reason; what was saved and attached is kept in the browser until the sidebar discards it; a `table` block is drawn from the notebook's sample tables in `fixtures/tables.json`, and `system-notes` from the notebook's notes, each row leading to its note | 2026-12-03, *Safra 2026 · Serra Gaúcha* on the screen and with print emulated, its `contents` block listing its headings, figures, tables, listings and equations, and each `Figure:`, `Table:`, `Listing:` and `Equation:` caption drawn numbered under its item; in edit mode on *Failing over the payments database*, a listing's caption written from its field and drawn under the block once back in reading |

## 7. Before calling something done

- [ ] The issue's "Done when" holds, checked the way a person would use the change, not only by a green suite ([SDLC §12](docs/SDLC.md#12-done-criteria)).
- [ ] `CHANGELOG.md` has the entry under `[Unreleased]`, in the same commit as the change.
- [ ] Every document the change touches is updated in the same commit ([SDLC §4.1](docs/SDLC.md#41-when-a-commit-touches-each-document)).
- [ ] `.gitignore` was assessed for every file or directory created, moved or deleted; no sensitive file is left untracked without an entry.
- [ ] The commit is on the branch of the cycle ([SDLC §3](docs/SDLC.md#3-branches)), pushed, and the CI of the branch is green.
- [ ] The issue, in its milestone, is closed as `completed`, with a comment naming the commit ([SDLC §5](docs/SDLC.md#5-when-an-issue-closes)).
