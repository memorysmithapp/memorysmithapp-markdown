# Changelog

All notable changes to this repository are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this repository adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.16.1] - 2026-12-20

### Fixed

- **An embedded section or block draws the footnotes it cites** (§7.12, #202): `![[Note#Section]]` and `![[Note#^id]]` carry the definitions the passage cites from the rest of its note, at its end most often, with their continuation lines and the definitions those cite in turn, and number them within the embed, as an embed of the whole note does. The reference used to reach the page as its characters, `[^x]`. Labels match with case folded, a reference inside code cites nothing, and a definition inside a fence is not one; a definition the passage writes itself wins over the note's.

## [0.16.0] - 2026-12-20

### Added

- **A note links to a dashboard of its notebook** with `[[dashboard:Name]]` (§5.10, #200). The target names the dashboard whose name follows the prefix, compared with case folded in a namespace of its own, only once no note answers it by name or by alias, so a note named `dashboard:Name` is still reached and keeps its edge. The prefix is lower case and English in every notebook. A link to a dashboard is never an edge; it shows the alias or the dashboard's name, an anchor takes no part, and an embed of a dashboard is drawn as its link. A name no dashboard carries is pending, reported under the new hint `dashboard-pending`. The renderer takes `dashboardAddress`, the address of the dashboard of a name or `null`, draws a pending one titled in the new `strings.pendingDashboard`, and `diagnose` takes it too; without it, `[[dashboard:Name]]` is an ordinary link. `SPEC.md` §5.1, §5.2, §5.10, §7.4, §7.13 and §10 declare it, `spec.json` carries `dashboard-link` and `dashboard-pending`, a conformance notebook may keep `dashboards`, resolved to the kind `dashboard`, and the suite has eight more cases. The playground keeps a dashboard in *enologia* and one in *continuity-engineering*, each leading to the note whose tables it would draw over, and *Índice* of the harvests and *Incident 4711 · Region loss* link to them.
- **A `table` block names its columns for the reader** (§7.15, #196): `columns: nome "Vinho", abrir_ate "Abrir até"` draws each column under the label after its name, in double quotes, a comma inside it included; the header, the sort button's title and the row shown whole use it, and `TableRowView` carries each drawn column's `label`. A label never closed, empty or followed by more words is a `table-key-invalid` notice. The playground's *Safra 2026 · Serra Gaúcha* labels the columns of its block.
- **A `table` block writes a number column without grouping** with its new `format` key (§7.15, #197): `format: safra plain` writes the column and its total as their digits, with the reader's decimal separator and no separator between groups, so a year reads 2023 in `pt-BR` and `en-US`. A format other than `plain`, or one over a column that is not a number or is not drawn, is a notice; `TableRowView` carries each drawn column's `format`. The block now has eight keys, and the suite two more cases.

### Changed

- On the screen, a `table` block's text and list columns share the width left by its dates, numbers and yes-or-no columns in proportion to the longest value or label each holds, from 6 to 40 characters, so a wine's long name takes more room than a short region and is no longer cut while a short column keeps empty room (#196).

### Fixed

- **An embedded passage's headings take their level from where the embed sits** (§7.3, #199): the first is drawn one level below the heading the embed sits under, level 2 when none precedes it, since the note's name is its title, and the ones after it keep their distance from it, none past level 6. An embedded section under a level-2 heading no longer shows a heading larger than its parent's, and sections embedded in a row read as parts of the note. A whole note embedded under the title alone now opens at level 2, not 1.
- **The `important` and `caution` callouts are drawn apart from `tip` and `warning`** (§7.1, #198): `important` in the aside hue with Lucide's message-square-warning, `caution` in the stop hue with octagon-alert, as GitHub tells its five alerts apart; `hint` stays a `tip` and `attention` a `warning`. `SPEC.md` §7.1 now says the five are five kinds, none an alias of another. A theme sets the icons with `--markdown-icon-important` and `--markdown-icon-caution`, `iconImportant` and `iconCaution`; the playground's *terminal* theme draws them apart too.

## [0.15.1] - 2026-12-16

### Changed

- `scripts/setup-repo.sh` turns private vulnerability reporting on, and reports it already in place when it is, so a repository it sets up has the channel `SDLC.md` §2.1 names (#194). `README.md`, `ARCHITECTURE.md` §4 and `AGENTS.md` §6 list it among the settings the script applies.
- `SDLC.md` §2.1, §4, §5 and §9, `AGENTS.md` §4 and `ARCHITECTURE.md` §4: a security finding is a draft private Security Advisory, never an issue, as MemorySmith's own SDLC §2.1 says (#192). It enters a cycle by the owner's go-ahead written in it and by its GHSA identifier in the description of the version's milestone; its fix lands on that milestone's release branch, under `Security`, citing neither an issue nor the advisory; and it is closed, not published, once a released version carries the fix. A vulnerability of a dependency that `pnpm audit` reports is one too, one advisory per dependency to bring up. The repository's private vulnerability reporting, through which a report from outside opens such a draft, is now on.

### Security

- A note whose lines nest many block quotes opens at once, and `diagnose` reports on it at once. The time to find where its code is, and to count its task boxes, grew with each level of nesting on a line, until the page that drew the note stopped answering.
- A note whose attachment link, or a link to a place in the note, carries a percent escape written wrong opens, and draws that part of the address as written. Such a link stopped the whole note from opening, and every note that embeds it with it; a link to a place in the note did nothing when followed.
- An image of a note that names another site is asked for without the address of the page it is drawn on, so that site no longer learns which note, notebook or page showed it. It still learns what any request carries, as the notice under the note says (`PRD.md` RN-RENDER-007).
- The formulas of a note are typeset with the KaTeX the host installed, the peer dependency at `^0.18.5`, and never with trust granted. They were typeset with the KaTeX 0.16 that `rehype-katex` brought, which the host never chose and which lacks the fixes of 0.18; `rehype-katex` is no longer a dependency, and a note draws as it did ([ADR-010](docs/ARCHITECTURE.md#adr-010-the-renderer-typesets-with-the-hosts-katex)). The math inside a diagram's labels is still typeset by Mermaid's own KaTeX.
- The workspace takes the fixed releases of the dependencies it locks: DOMPurify 3.5.1, with which Mermaid sanitizes the labels of a diagram; Vite 6.4.6, which serves the playground; Vitest 4.1.12, which runs the tests, with the Tinypool and the Vite it brings; ws 8.23.2, under jsdom; and semver 6.3.2, under the playground's Babel. A host keeps its own lockfile: Mermaid's range admits DOMPurify 3.5.1, and a host takes it there.

## [0.15.0] - 2026-12-05

### Changed

- **A note whose name nobody can read has no name** (§5.3): a `name:` with no character a person sees — a zero-width space alone —, with a control character, or with a control of the direction of text, which drew one name as another, is reported as unnamed, as a name carrying `#`, `[`, `]` or `|` already was. The joiner of an emoji is kept. The renderer reads it so, and the conformance suite has a case for each (#189).

## [0.14.0] - 2026-12-03

### Added

- A `contents` block also lists the note's listings and equations, in `listings:` and `equations:` groups that take a `title`, and counts a `mermaid` diagram among the figures, in one sequence with the images (#184). A listing is a code block, fenced or indented, whose info string is not `mermaid`, `table`, `contents` or `properties`; an equation is a `$$` block on lines of its own, never `$…$` nor `$$x$$` within a line. Each kind is numbered wherever its items stand, in a callout or a list item as at the top level. A caption is the paragraph after an item, after a blank line, that starts with its kind's keyword, case folded: `Figure:`, `Listing:` or `Equation:`, as `Table:` already was. It is drawn under its item without its keyword whatever lists it, numbered where its kind is listed, and names the item in a contents, an image's before its title; without the blank line, or with another kind's keyword, the paragraph is text. A listing or an equation with no caption is listed by its number, and so is a diagram. New words: `strings.contentsListings`, `strings.contentsEquations`, `strings.listingNumber` and `strings.equationNumber`. In edit mode the *Caption* field sits under every diagram, listing, equation and image figure at the top level of the note, as under a table, and *Contents* offers the two new lists. `SPEC.md` §7.17, §2 (pandoc-crossref, and the two captions this specification originates), §3.7, §7.2 and §7.8 declare it, `spec.json` carries `figure-caption`, `listing-caption` and `equation-caption`, and the suite has eight more cases. The playground's *Safra 2026 · Serra Gaúcha* draws the five lists, and a diagram, a listing and an equation of *continuity-engineering* carry a caption.

### Fixed

- In edit mode a `contents` block lists the headings reading lists (#185). It planned the outline over the note as written, where a style block's `:::{style}` over its options' `---`, and its last option over the closing `---`, are setext headings, so both were listed as entries; it now plans it over the text reading does, the style block's fences and options out, and numbers the headings a style block numbers, which it did not either (#174).
- Where a contents lists the tables, the line under a `table` block is its number and its entry, its `title` else its table, as in the contents (#186). It carried the number alone. The playground's two `table` blocks, in *Safra 2026 · Serra Gaúcha* and *Recovery Time Objective*, now write a `title`.

## [0.13.2] - 2026-11-22

### Fixed

- A `contents` block draws no list that has nothing to list, its title included, and draws nothing in a medium where none of its lists has an entry, as `none` does (#181). `figures:`, `tables:` and `attachments:` drew their title over an empty list in a note with none of them, and a note with no heading drew *Contents* over nothing, on the screen and in print. While a kept file that may be a figure is not known yet, an otherwise empty contents is a hidden `nav` that stays `aria-busy`, so a host that prints still waits. `SPEC.md` §7.17 says so.
- In edit mode a table's caption is its field alone (#182). The `Table: …` paragraph after a table was drawn as a line of the editor too, right under the *Caption* field that holds it, so the caption showed twice and could be edited apart from the field; the table's block now covers it, and shows it among the table's lines only when the author is on the table. The field is under every table, empty when it has none, writes the paragraph after a blank line and takes it out, with that line, when emptied; a caption written over several lines, or as `TABLE:`, keeps its bytes until the field changes. The field is as wide as the table. A `table` block draws no field: its `title` is one of its lines.

## [0.13.1] - 2026-11-22

### Changed

- `SDLC.md` §2 and `AGENTS.md` §4: each repository stands on its own, as `memorysmithapp-template` v0.5.4 says (#179). A problem found in another repository is registered there, as one issue, and no sub-issue is opened elsewhere; comparing with the template is this repository's own work, in its own cycle. It replaces the rule that registered a gap at its origin with a sub-issue in every repository it reached.
- `SDLC.md` §2 and §8 and `AGENTS.md` §4 state two rules `memorysmithapp-template` v0.5.3 added (#179, #176): a cycle is planned from every open issue, reviewed with the owner, leaving one out being the owner's decision with a reason; and a workflow that delivers to an environment is dispatched only on the owner's go-ahead, which a go-ahead to implement is not. With no staging here, that environment is a pre-release of the packages on npm (#176).

### Fixed

- `scripts/setup-repo.sh` gives the organization's team `contributors` write on the repository, as it does `maintainers`, and requires both teams to exist, as `memorysmithapp-template` v0.5.3's does (#179). A repository it set up left `contributors` at the organization's base permission, read, so its members could push no branch, create no milestone and apply no label.

## [0.13.0] - 2026-11-22

### Added

- A `table` block's row can lead somewhere (#171, memorysmithapp/memorysmithapp#531). Beside a page's `rows`, the host may answer `links`, each row's address or `null`, and `linkColumn`. The cell of that column, when drawn, else of the first column drawn, is a link drawn as the note's links are: an address of the host's own through `renderLink`, another through the address filter. A click on it follows it and opens no dialog; a click elsewhere on the row, or Enter on it, still opens the row whole; in print the link stays. A host that answers no address draws as before, and `runTableQuery` answers none. The playground answers a `system-notes` table of the notebook's notes, each row leading to its note, which *Índice* of the Safras folder reads.
- A note says how its properties are drawn in a ` ```properties ` block (#172). `keys` names the keys drawn, in that order, and leaves the rest out, a key the note lacks being drawn as nothing; `title` titles them, `fold` starts them `open` or `closed`, `place` draws them at the `start` or the `end` rather than where the block is written, and `screen` and `print` groups set one medium, or draw nothing there with `none`. The name stays the note's title, at the top. `SPEC.md` §7.18 declares it, with two notices, `properties-key-unknown` and `properties-value-invalid`; `spec.json` carries `properties-block` and the suite has three cases. The host's new `properties`, in the same structure, gives the defaults of a block, `place` excepted, and says how a note with no block draws its properties, which, with none, are drawn exactly as before. The theme's `properties` slot is handed the chosen entries with `part`, `title` and `fold`, and a slot that draws nothing still wins. Inside an embed a block draws nothing. In edit mode a block is drawn as reading draws it, and *Properties*, on the toolbar and in the editing menu, writes one from a form that offers the note's keys to choose and order. New words: `editor.propertiesBlock` and the form's. `diagnose` reports the notices, and each demonstration notebook writes a block. The playground takes `?properties=end`, `print` or `hidden`.
- A `contents` block also lists the note's figures, tables and attachments, in `figures:`, `tables:` and `attachments:` groups that take a `title` (#175, #170). A figure is an image alone in its paragraph, remote or a kept file whose media type is an image's; a table is a Markdown table or a `table` block, in the sequence the appendices use; an attachment is a kept file the note embeds, listed once. Each entry is its title, then the kept file's description, then its name. Where a medium lists a kind, each figure or table carries a line under it with its number, in the new `strings.figureNumber` and `strings.tableNumber`, and elsewhere nothing changes. A table's caption is Pandoc's: a paragraph after a blank line that starts with `Table:`, drawn under the table without its keyword whatever lists it, and taking it to an appendix as its title. A `table` block takes a seventh key, `title`, which names it in a contents and on its appendix. `SPEC.md` §7.17, §7.15 and §2 (Pandoc) declare them, `spec.json` carries `table-caption`, and the suite has four more cases. In edit mode a field under a table writes its caption, and *Contents* offers the four lists. New words: `strings.contentsFigures`, `contentsTables`, `contentsAttachments` and `editor.tableCaption`; `TableAppendix` gains `title`. Each demonstration notebook captions a table.
- The style numbers a note's headings with a fifth key, `numbering` (#174): `decimal` numbers the outline 1, 1.1, 1.2 from the highest level it numbers, and `none`, the default, numbers nothing. It is a key of the host's `noteStyle` and of a `:::{style}` block, the nearest winning, and a heading in a passage of `none` takes no number and advances no counter. The number is drawn before the heading's text and before its entry in a contents, in reading, in edit mode and in print, and never written into the note; the `heading` slot is handed it as `number`. `SPEC.md` §7.16 declares the key, and the suite has two more cases. *Style*'s form offers it, with the new words `editor.styleNumbering`, `editor.styleNumberingNone` and `editor.styleNumberingDecimal`. The playground takes `?numbering=decimal`.
- A note declares its table of contents in a ` ```contents ` block (#173, #170). `SPEC.md` §7.17 declares it: the note's outline as links nested by level, an empty block listing the headings three levels deep. Its lines, in YAML's shape, set `headings` with `title` and `depth`, `place` (`start`, `end`), and `screen` and `print` groups that override the root for their medium, or draw nothing there with `none`. §3.3 gives every heading a slug, GitHub's, and §5.2 makes a link to `#slug` lead within the note, no edge and never pending. §2 cites Docutils. Two notices: `contents-key-unknown` and `contents-value-invalid`. `spec.json` carries `contents-block`, `heading-slug`, Docutils and the notices, and the suite has seven cases. The renderer draws the block where it is written or where `place` sends it, on the screen and in print, a drawing for one medium marked `data-media`, and nothing inside an embed. Headings carry their slug as their id, prefixed `user-content-`, and as `data-heading`, which the theme's `heading` slot is handed too, and a link to `#slug` lands on its heading. The host's new `contents`, in the same structure, gives the defaults of a block, `place` excepted, and a contents to a note with no block. In edit mode a block is drawn as reading draws it, and *Contents*, on the toolbar and in the editing menu, inserts or changes one from a form. New words: `strings.contentsHeadings`, `editor.contents` and the form's. `diagnose` reports the notices, and each demonstration notebook writes a block and a link to a heading. The playground takes `?contents=start`, `end` or `print`. The renderer depends on `mdast-util-to-hast` to draw an entry.

### Fixed

- A note an embed cuts, with no footnote, gives each run its own place among the runs (#175): `footnotes?.runs[run++]` counted nothing when the note had no footnotes, so every run took the first one's, and a printed note's appendices were numbered and linked from the first run's tables (#165).

## [0.12.1] - 2026-11-20

### Fixed

- `scripts/setup-repo.sh` creates the branch protection of a repository whose default branch has none, instead of dying with "cannot read the branch protection": under `pipefail`, `gh api … | grep -q 'HTTP 404'` took the exit status of `gh` and never saw the 404. gh's message is now captured and tested on its own, as in `memorysmithapp-template` (#168, memorysmithapp/memorysmithapp-template#46).

## [0.12.0] - 2026-11-18

### Added

- The editor writes a `:::{style}` block from its controls (#166). *Style*, on the toolbar and in the editing menu's Insert, opens a form of the four keys, each starting at the notebook's, which writes no key. It wraps the selection, or the paragraph the cursor is in, in a new block, which opens below the frontmatter even when the whole note is selected. On the block the cursor is in, it changes that block's options and nothing else. In edit mode a block is drawn as reading draws it: its fence and options as what it sets while the author is elsewhere, and its content in its style. New words: `editor.style` and the form's.
- The editor justifies a table's column from the table's controls (#166): *Justify*, a new `editor.alignJustify`, writes `;---;` in the column's delimiter cell and, pressed again, `---`. The editor reads a table with a justified column as a table and draws the column justified.
- A passage of a note can differ from its notebook's style in a `:::{style}` block (#164), MyST's directive with its options in a `---` block. The options are `font` (`sans`, `serif`), `headings`, `text` and `tables` (`left`, `center`, `right`, `justify`). `SPEC.md` §7.16 declares it, with what wins: a column's delimiter over `tables`, an inner block over an outer one, a block over the notebook's style. §2 cites MyST, §3.3 counts the headings a block holds in the outline, §3.4 gives `---` its fourth reading, the options, and §6.1 says a block above the frontmatter leaves the note without one. Three new notices cover options a block cannot take and a block never closed: `style-key-unknown`, `style-value-invalid` and `style-unclosed`. `spec.json` carries `style-block`, MyST and the notices, and the suite has eight cases. The renderer draws the block in a `div.style-block` carrying its style, nested blocks and the embeds a block holds included, and `diagnose` reports the notices. Each demonstration notebook sets a passage in a block.
- A host sets a note as its notebook's style says, through the new `noteStyle` (#164, memorysmithapp/memorysmithapp#493). It takes the face, `sans` or `serif`, and the alignment of headings, of paragraphs and list items, and of tables: the cells of a column whose delimiter declares none, and a `table` block's text columns. Each alignment is `left`, `center`, `right` or `justify`. Justified text hyphenates in the language of `strings.locale`, which the root then carries. The style applies in reading, in edit mode and in print, and a column's own delimiter wins over it. A value the style cannot take is ignored, and a note with no style is drawn exactly as before. The new `--markdown-font-serif` and `ThemeProperties.fontSerif` name the serif face.
- A table's column can be justified with `;---;` in its delimiter row, the specification's first form of its own (#164). `SPEC.md` §4.1 declares it beside GFM's colons, and §1.1, §2 and §2.1 now name this specification as the source of that one form and §4.1 as the one place it extends GFM. A `;` on one side of a cell, or beside a colon, leaves no table. Outside MemorySmith the table draws as text. `spec.json` carries `table-justified` and a source for this specification, and the suite has two cases: a link in a justified column, and a one-sided `;`. The renderer draws the column justified, its header included, in a quote or a callout too, and leaves rows inside code alone. Each demonstration notebook justifies a column of one table.
- A row of a `table` block opens whole on the screen (#163): a click on it, unless it selected text, or Enter on it hands the host's new `openTableRow` a `TableRowView` — the table, the drawn columns, the row and each value as the table draws it — for the host's own dialog, and without it the block opens a native `<dialog>` of each column's name and value, closed by its button, Escape or a click outside it. A printed block opens nothing.
- A printed note can carry its tables as appendices at its end (#165, memorysmithapp/memorysmithapp#494). With the host's new `tablesAsAppendices` beside `printing`, each Markdown table and each `table` block gives its place to a reference, linked to its appendix, in the new `strings.tableAppendixReference`. The appendices follow the note in order, numbered in one sequence across both kinds and across the embeds that cut the note. Each is titled in the new `strings.tableAppendix`, with the table a block names or the Markdown table's number among the note's Markdown tables, and printed whole on a page of its own. Each is a `section.table-appendix` whose id the reference names, so a host can number its page with `target-counter()` and choose its orientation with a named page. On the screen, and in print without the option, nothing changes.
- The `--markdown-pager-*` properties (`bg`, `color`, `border`, `radius`, `padding`, `font`, `hover-bg`, and `words-from`) and their `ThemeProperties`, which style Previous and Next of a `table` block and the button that closes a row shown whole as the host's own buttons, and set the narrowest block on which they show their words (#163).

### Changed

- A `table` block keeps its rows one height and its footer in place on the screen (#163, memorysmithapp/memorysmithapp#491). A cell holds one line, a longer value ending in an ellipsis; the table is laid out at the width of the block, a date, a number and a yes or no as wide as the values of the first answer need and the text columns sharing the rest, so turning a page or sorting moves no column, and a narrow block scrolls sideways; a shorter last page keeps the height of a full one. Printing is unchanged: every row whole, every value wrapping.
- The footer of a `table` block draws which rows it shows of how many on the left, through the new `strings.tableShowing(first, last, total)`, and Previous and Next on the right, each an arrow and the host's word, the arrows alone on a narrow block (#163). `strings.tableRows` and `strings.tablePage` are removed, and the English `tablePrevious` and `tableNext` are now *Previous* and *Next*, the words beside the arrows.

## [0.11.2] - 2026-11-17

### Changed

- `docs/SDLC.md` answers four questions its branch rules left to a guess, with the text memorysmithapp/memorysmithapp-template#44 decided: while a release is open, a `docs/` or `chore/` issue takes that release's milestone (§2); `release/`, `docs/` and `chore/` branches start from `main`, `feat/` and `fix/` from the release branch they land on (§3); the open cycle brings `main` in with a merge committed on the release branch, without a pull request, the released sections of `CHANGELOG.md` kept as `main` has them and `[Unreleased]` holding both sides' entries (§3, §11); and after a merge into the release branch the closing comment names that merge commit (§5) (#160).

## [0.11.1] - 2026-11-16

### Changed

- `scripts/setup-repo.sh` also gives the organization's team `maintainers` write on the repository and sets the branch protection of the default branch, restricting pushes, and so merges, to that team, administrators included, with no force push, no deletion, and no review or check of its own; idempotent as before, comparing it in the shape of its request. It refuses a repository not owned by an organization, an organization without the team `maintainers`, and a default branch with no commit (#156, memorysmithapp/memorysmithapp-template#39).
- Only a maintainer merges to `main`, with no approval and nothing bypassed; a contributor keeps write, and merges into a `release/vX.Y.Z`, never into `main`. `docs/SDLC.md` §1, §7, §8 and §10 say it, `docs/ARCHITECTURE.md` INV-03, §4 and §5 describe the ruleset and the branch protection, ADR-009 records the decision, and `AGENTS.md` INV-03 and the limit on rulesets cover the branch protection (#156).

### Removed

- `.github/CODEOWNERS`, which asked for the owner's approval of every change (#157). The ruleset `main` requires no approval and no code owner review, and only the team `maintainers` merges to `main` through its branch protection (#156, memorysmithapp/memorysmithapp-template#39), so the file only requested a review, never from the pull request's author, and said what no longer held. `docs/SDLC.md` §3 no longer names it.

## [0.11.0] - 2026-11-16

### Added

- The workflow *Release* closes the milestone `vX.Y.Z` once both packages are on npm at that version, on the release or on a run started again on its tagged commit (#150, RN-PUB-003). A release whose publish failed keeps its milestone open; a milestone that still holds an open issue or pull request stays open and the run summary names each one; a version with no milestone is not an error, and neither fails the release. It runs `scripts/close-milestone.mjs`, memorysmithapp/memorysmithapp-template#32's, with `issues: write` beside `contents: write` and `id-token: write`.
- The specification says an embed never reaches the note it is written in (#147, `SPEC.md` §5.2, §5.8). Inside a note, `![[target]]` is resolved as any reference is and the note itself is then taken out of what matched; when it was the only match, by its name or by an alias, the embed reaches the attachment of that name, else it is pending. A note named `foto.jpg` that shows `![[foto.jpg]]` shows the file, and another note named `foto.jpg` comes before it. A link, `[[target]]`, still reaches its own note, so `[[x#Section]]` in `x` is a link to its own section. Five conformance cases cover it, and a case's notebook may now hold the input itself, `includesInput: true`, which the checker and the types know.
- The host contract has `noteAddress`, the address of the note being drawn as `choose` gives addresses, and `loadNoteAt`, which loads a note by that address (#147). With `noteAddress`, the reading page, the editor and `diagnose` take the note out of what an embed of its own name or alias reaches: a name is decided at once from the count, an alias by asking `choose`, and one other note left is loaded by address. Without it nothing is excluded, which is right for a guidance, a template or a draft; without `loadNoteAt`, an embed whose other note only an address tells apart is drawn pending, as an ambiguous one is. In edit mode the note's name is read from the text the host gave, so a rename takes effect once it is saved.

### Changed

- `SDLC.md` §2 registers a gap at its origin: process in `memorysmithapp-template`, notation in this repository, product in `memorysmithapp`, with a sub-issue in each other repository it reaches, opened when it is registered. The agent registers them and reports their links without asking whether to open them, and the go-ahead and the milestone stay with the owner. `AGENTS.md` §4 points at it (#152, the text of memorysmithapp/memorysmithapp-template#36).
- `SDLC.md` closes the issue of a single-purpose branch when its pull request is merged to `main`, naming the merge commit, instead of on the branch before review; gives such an issue the milestone of the next version, whose cut carries its `[Unreleased]` entry; and says when a fix of a released version is a patch version of its own rather than an entry of the open cycle, and that the open cycle then brings `main` in (#153, the text of memorysmithapp/memorysmithapp-template#37).
- `SDLC.md` says which branch takes what (#149): a change to what the two packages publish, or to a script or workflow of the repository, lands on the `release/vX.Y.Z` of its issue's milestone, committed there or brought by a pull request whose base is that branch, because nothing here stops it on `main` and it would sit there unpublished; a single-purpose branch reaches `main` only when it touches nothing published, and a hotfix is a release of its own. The go-ahead puts the issue in a milestone, "the branch of the cycle" in §5 and §12 names that release branch, and a commit on a `feat/` or `fix/` branch closes no issue. `AGENTS.md` §4 and §7 follow. The text is memorysmithapp/memorysmithapp-template#31's, differing where this repository publishes to npm.

### Fixed

- `scripts/pack-check.mjs` reads what `npm pack --dry-run --json` lists under npm 12, which answers an object keyed by the package's name where npm 11 answered a list (#154). It threw under npm 12, and would have failed every pull request's *Quality* once the runner's npm moved; `packedFiles` reads both shapes, and fails only when npm names no single package with its files.
- A run of the workflow *Release* started again on a commit whose tag it pushed but whose GitHub Release it failed to create now creates the missing Release with the notes of the version's section, then publishes the packages and closes the milestone, instead of skipping the Release and reporting green (#151). `scripts/release.mjs` reads whether the Release exists with `gh`, decides `publish` when it is missing, and fails when it cannot tell; `scripts/publish.mjs` takes `publish` as it takes `tagged`. The Release still comes before the publish, so a run that cannot create it publishes nothing and closes no milestone. The decision is memorysmithapp/memorysmithapp-template#35's.
- An embed reaches a note before a file of the same name, as `SPEC.md` §5.2 and §5.8 order them (#148). The renderer asked the host whether the notebook keeps a file before asking for a note, so `![[x]]` in a notebook holding a note `x` and a file `x` drew the file while an index made the edge to the note. The reading page, the content of an embedded note, the editor's blocks and marks, and the measuring of an embed before it is reached now ask `embedReach`, which counts the notes first; a file is drawn only when no note answers the name. The conformance suite has the case, `resolution/a-note-comes-before-an-attachment-of-its-name`, and the renderer's tests now resolve every embed of the suite's resolution cases.

## [0.10.2] - 2026-11-11

### Fixed

- A plain item in a list that holds tasks no longer draws its marker outside the note (#144). A list with a task had its indent cut to 0.4em for the whole list, which left a plain item's bullet no room. A list with tasks now keeps the indent of any list, and a task's box hangs in it where a plain item's marker does, so every item starts its text in one column, a wrapped line included.

## [0.10.1] - 2026-11-11

### Fixed

- A task item is no longer pulled 1.2rem left of its list (#142). Its box started outside the note's text, which a wide page hid and a container with little padding did not: in a card of 14px the boxes crossed the left edge of the text above them and touched the card's border. An item now starts where its list's indent puts it, inside the note.

## [0.10.0] - 2026-10-30

### Added

- The specification declares the `table` block, a fenced block that presents a table of the notebook through a query (#137, `SPEC.md` §7.15): `table` names it, `columns` chooses and orders its columns, `where` filters its rows, `sort` orders them by columns `asc` or `desc`, `page` takes from 1 to 100 rows a page, 25 when absent, and `total` sums a number column over every row the filter returns. Its keys are in English in every notebook; a block that cannot be read is drawn as what is wrong with it, a printed note carries every filtered row, and where no tables are kept the block is a code block. A table is data the notebook keeps beside its notes, with columns of kind `text`, `number`, `date`, `boolean` or `list` named by one word (§5.9): a block references the table it names, compared after NFC with case folded and in a namespace of its own, never an edge, and pending when no table carries the name.
- The specification declares the query language whole (§6.9), with MemorySmith's search as its source: terms that must all match, phrases, a dash that starts a term, `OR`, groups, `field:value` with case and marks folded, and intervals, which now compare a number as well as a date; §6.7 and §6.8 are its rules for dates. What makes a query an error is listed, and a range is inverted as its field's kind compares it.
- `spec.json` carries the block as `table-block` and the reference as `table-reference`, and six notices: `table-unnamed`, `table-key-unknown`, `table-key-invalid`, `table-column-unknown`, `table-filter-invalid` and `table-pending`. Thirty-seven conformance cases cover the keys, their defaults and limits, the reference and the pending reference, and filters that read and that do not, under a new field, `tables`, and tables a case's notebook keeps, each with its columns, which the checker and the types know; a resolution may be of kind `table`.
- The renderer reads a `table` block and its filter (`src/table-block.ts`, a port of MemorySmith's search parser), and `diagnose` reports the six notices on the line of the key each is about, a pending table and a mistake against a table's columns only when the host gives `tables` (#137). The two demonstration notebooks each write one, in context.
- The renderer draws a `table` block as its table where the host gives `queryTable` (#138): the host runs the filter and answers one page, the row count, the total and the table's columns. The table shows a page at a time with its count and a way between pages, values in the reader's locale and always as text, a number formatted from its digits so a decimal of 38 digits is never rounded, and the total over the whole filter under its column; a header sorts for the reader alone, asking the host again, and never changes the note. Edit mode draws it the same while the author is elsewhere. Without `queryTable`, or when the block cannot be answered, it stays a code block. `runTableQuery` answers a request from rows held in memory, and the playground serves the demonstration notebooks' `outages` and `leituras` through it; new words: `tableRows`, `tablePage`, `tablePrevious`, `tableNext`, `tableTotal`, `tableEmpty` and `tableSortBy`.
- A `table` block that cannot be answered is drawn as what is wrong with it, in place of the table: a block that names no table, an unknown key, a key written twice or a value that cannot be read, a column the table lacks, a filter that is an error, and a table the notebook does not keep, each in the reader's words (`tableProblem`) with the line that makes it (#139). A host that fails says so (`failed`) above the block as written.
- With the new `printing` prop, a `table` block asks for every row its filter returns, in its declared order, and is drawn with no control, its header repeated on each printed page, its total, and a line naming the table, the filter, the row count and when the rows were read (`tablePrinted`) (#139). The host sets it and prints once no `aria-busy="true"` is left; the playground shows it at `?print=1`.

### Changed

- A fenced block whose info string is the word `table` is no longer an ordinary code block (#137, #138). A note that already writes one for another purpose raises the table notices in `diagnose`, and is drawn as a table, or as what is wrong with it, under a host that gives `queryTable`; its bytes are unchanged, and any other info string keeps it code.

### Fixed

- A flag of a Bash code block, `-euo` or `-name`, is no longer drawn in violet on a violet tint, as a parameter reference is (#140). The style of a parameter reference, added in v0.9.0, also matched the class Prism gives a shell flag; it is now named by the `data-parameter` attribute that only a parameter carries.

## [0.9.0] - 2026-10-25

### Added

- The specification declares the parameter reference, `{{name}}`, which marks where a value goes in a note of a model and is filled in when a notebook is created from it (#134, `SPEC.md` §7.14). The name opens with a letter or `_` and goes on in letters, combining marks, digits, `_` and `-`, compared after NFC; a reference is the shortest match, needs two unescaped `{`, and a run that does not close as one is text. It is read in text, headings, callout titles, a wikilink's target and alias and the frontmatter's values, and never in code, a `mermaid` diagram, math, a destination, an autolink or raw HTML. A wikilink whose target writes one is no edge and not pending (§5.2), an embed of one transcludes nothing, and an attribute a value of which writes one is not indexed (§6.3); a Writer quotes a reference that is a whole value. `spec.json` carries it as `parameter-reference`, and nineteen conformance cases cover the names, the escapes, the contexts it is not read in, wikilinks and the frontmatter, under a new field, `parameters`, which the checker and the types know.
- The renderer draws a reference nobody filled in as a parameter, braces and all, in the reader's words (`strings.parameter`) and in a colour a theme sets with `--markdown-parameter` (#134): in the body, in a property's value and in the note's name. A wikilink to one is drawn as the parameter and leads nowhere (`strings.parameterLink`), an embed of one expands nothing, and `diagnose` reports neither as pending. In edit mode a reference is a decoration over characters the author edits. Code, diagrams and math are left as they were.

### Changed

- A note that already writes `{{name}}` for another purpose — a template written for another editor — now shows it drawn as a parameter, since the renderer cannot tell a model from a notebook (#134). Its bytes are unchanged; escaping the first brace, `\{{name}}`, or a code span keeps it text.

## [0.8.5] - 2026-10-19

### Fixed

- The renderer no longer publishes two modules whose names differ only in case (#131): `dist/Markdown.js` with `dist/markdown.js`, and `dist/Transclusion.js` with `dist/transclusion.js`. Vite's dev server resolved an import of `./Markdown.js` to `markdown.js` and failed to start, and either pair cannot both exist on a case-insensitive filesystem. The text helpers now build as `source.js` and the embed helpers as `embeds.js`. `pack-check` fails when two files of a package differ only in case.

## [0.8.4] - 2026-10-18

### Fixed

- The workflow *Release* no longer fails on a push to `main` that carries no bump, once the version has been tagged: a tag on an earlier commit of the merged history means the version was released before, and the push releases nothing (#126). It failed on the merge of #125, saying that the version names one commit; it still fails when the tag names a commit outside that history.

### Changed

- The root holds only what a tool or a convention looks for there, as in `memorysmithapp-template` v0.3.0: `PRD.md`, `ARCHITECTURE.md` and `SDLC.md` move to `docs/`, and `CLAUDE.md` to `.claude/CLAUDE.md` as the line `@../AGENTS.md`, since an import resolves from the file that holds it (#124). `Quality` check 3 requires that line and fails on a `CLAUDE.md` at the root, and the checks skip the worktrees under `.claude/worktrees/`; `.gitignore` keeps out `.claude/settings.local.json` and `.claude/worktrees/`. The renderer's README links to the architecture at its new place; a version already on npm keeps the old link until the next release. ADR-007 records the layout.

## [0.8.3] - 2026-10-17

### Fixed

- In edit mode, an embedded kept file that is not a picture takes the width of the column, as in reading mode (#122). Its frame, the one a kept image is sized in, shrank to what it held: a file's card was as wide as its text, a video player 300px wide, and an audio player, having no width of its own, was drawn 0px wide and did not show at all.
- An image sized as a share of the page in edit mode no longer shows the ratio lock, the height field and its `px`, which mean nothing under `%`: they keep their place, so the width, the unit and the buttons after them do not move when the unit changes (#121). The height field was shown disabled, and a press on it, or on the lock, put the editor's caret where it fell and showed the image's source; a press there now shows nothing, as one on a gap between the controls does.

## [0.8.2] - 2026-10-17

### Changed

- The playground's demonstration notes write one paragraph per line rather than wrapping it at 78 characters, as MemorySmith's notes do, so in edit mode a paragraph fills the column as its callouts do, where each source line had ended short of it (#118). Every soft break inside a paragraph, a list item or a quotation became a space; hard breaks, a callout's title line, code, formulas, tables, the frontmatter and comments are as they were. Every note draws the same in reading mode, and the comparison with MemorySmith finds the same 88 identical pairs and 44 deliberate.

### Fixed

- A choice made from a save's notice holds the note until it settles (#119). Edit mode became writable as soon as the choice started, so what the author typed while the host ran it, MemorySmith's *Discard my edit and reload* fetching the note, showed on the screen and was replaced by the text the host gave back, with the status saying *Saved*. The note now stays held, a key writing nothing, until the action settles and a turn after, so the host's text is in first; the status says *Updating…* and is marked busy meanwhile, where it said *Saving…*.
- Ctrl+Shift+Z redoes in edit mode on every platform, as Ctrl+Y does and as Cmd+Shift+Z does on macOS (#120). CodeMirror binds it to redo on Linux only, and elsewhere it undid one more step; the *Redo* button's title names both keys.
- Resizing an image from its handle near the end of a note moves only the text below it: the top of the picture stays where it is on the screen and the handle under the pointer, whether the editor scrolls itself, in a pane of the host or in the window (#116). Shrinking it made the page shorter than where it was scrolled to, so everything above came down, as much as 169 pixels in Chromium, and growing it after that, the browser's scroll anchoring made it grow upward. While the handle is dragged the note has room after its last line for as much as the picture may shrink, the anchoring is off, and any move of the picture's top is scrolled back; the room stays after the release, so the page does not jump, and is given back as the author scrolls up.

## [0.8.1] - 2026-10-16

### Fixed

- A click or a touch on an image in edit mode no longer shows its source: the picture is sized in place, as a table is edited in place, and like a table it shows its Markdown from a *Source* button among its controls, or when the caret reaches it from the keyboard (#112). An embed with no picture, a kept file's card, still shows its source at a click, having no controls. A link around an image is followed with Ctrl or Cmd held, which in edit mode did nothing, since the editor received no press from inside a drawn image.
- An image whose width is a share of the page, `|50%`, is drawn in edit mode at that share of the column the note is read at, as reading mode draws it, rather than at that share of the frame around the picture, which shrank it: a 192px picture at `|21%` in a 700px column was drawn 40px wide, and switching its unit back to pixels wrote `|40` (#113). Switching to `%` and back with nothing changed between writes the size it had, its height included, rather than the width the share rounds to.
- A double click in edit mode selects the word it starts on, and a triple click its line, beside a formatted run too (#114). The first press moved the caret, which showed the markers beside it or hid the ones it left and moved the rest of the line under the pointer by their width, so the second press selected the marker or the next word: bolding a word and then double-clicking the next one to italicize it italicized `**`. The second and third presses are now read where the first one fell.

## [0.8.0] - 2026-10-16

### Added

- An image's width may be a share of the page, `|50%`, from `1%` to `100%`, in a Markdown image, `![Curva|50%](…)`, and in the embed of a kept file, `![[curva.png|50%]]` (`SPEC.md` §3.14 and §5.8). It is a share of the width the note is read at — the column, the cell or the callout it stands in — with the height following the image's ratio, and a maximum: an image narrower than it keeps its own width, so it is never enlarged and blurred. A height in percent, a mixed pair (`50%x180`), `0%`, `150%` and fractions are not dimensions and stay part of the description, and after a note's name the pipe is still the alias. The renderer draws it as a `max-width` in reading and in edit mode, `renderAttachment` and the `attachment` slot receive it as `percent`, and `readDimensions` and `readImageAlt` answer it; `writeDimensions` and the type `Dimensions` are exported. Two conformance cases hold it (#108).
- `AttachmentRequest`, what `renderAttachment` receives, carries the `description` and the `title` a Markdown image that names the file wrote, and the `attachment` slot its `title` (#104).
- The controls of an image in edit mode cover what its notation writes (#106): a width and a height with a lock between them — locked, as for `|300` or no size, the height follows and only the width is written; open, as for `|300x180`, both are — the width's unit, pixels or a share of the page (#108), a field for a Markdown image's description, which edits the text before its pipe and keeps it, the description of an embedded file shown read-only, and a handle of diagonal arrows that keeps the proportion, or with the lock open or Shift held does not, and says which in its title. `strings.editor` words them with `imageHeight`, `imageUnit`, `imageDescription`, `imageKeepRatio`, `imageFreeRatio`, `imageResizeKeep`, `imageResizeFree` and `imageOutOfRange`.

### Changed

- The controls of an image in edit mode stand under the picture rather than over its top left, often its subject, and in the flow on a screen with no hover; the handle is a 24px target at the picture's corner, and the button back to its own size has the icon of an undo rather than that of a link out of the page. `strings.editor.imageWidth` is *Width*, its unit beside it (#106).
- The description of an image is its hover hint as well as its `alt`: a picture's `title`, in reading and in edit mode, is the description written before its pipe, or for an embed the kept file's own, so a person who sees the picture can read what its author said of it — before, it was heard by a screen reader or seen when the picture failed to load, and nothing else. A title written after the destination, `![Curva](curva.png "Safra 2026")`, keeps its place, the dimensions are never part of it, and a kept picture with no description has its name as its `alt` and no hint (#109).
- An image whose destination names no host — `![Curva|300](../assets/curva-2026.png)`, the form a vault exported from a desktop editor writes — is the file the notebook keeps under the last segment of its path, as `SPEC.md` §5.8 now states without contradicting itself: its query and fragment dropped, percent-decoded, `/` and `\` separating, case-exact, and a file only, never a note. It is drawn as `![[curva-2026.png]]` is, in reading and in edit mode — an image at the dimensions after its pipe, with its description as the `alt`, the file's own when it wrote none, and its title kept; a player; or a card with its description as the text — and a name nothing is kept under shows its description marked pending, and is never asked of a path under the page, where it drew nothing but a 404. `diagnose` reports it as `embed-pending`. Thirteen conformance cases hold the rule, and the example of `image-dimensions` in `spec.json` is a remote image, since `engelbart.jpg` now names a kept file (#104).
- `readDimensions` answers `width: null` and `percent` for a share of the page, so its `width` is `number | null`; every answer and `readImageAlt`'s carry `percent` (#108).
- The menu of a right-click in edit mode opens with Cut, Copy and Paste, as every other context menu a person knows does, before *Format* and *Insert*, which keep their order. The focus lands on the first entry that runs: Cut with a selection, Paste without one (#110).

### Fixed

- The width field of an image in edit mode replaces its value when the author types, rather than appending to it: it selects what it holds when a click, a double click or Tab gives it the focus. A size a reader would not see — under 16 pixels, past the wider of the text column and the picture's own width, or anything but digits — is refused where it was typed, the field marked and saying the range, and the note keeps its size, where `200` followed by `180` wrote `|99999` and a small one `|1`. It is a text field, with no spinner of its own (#105).
- A press or a touch on an image's controls in edit mode no longer shows the image's source. A press between two controls, beside a field or on the space between the picture and its controls put the editor's caret where it fell, in Chromium, and the image was drawn as its notation; a touch on a control, or the click a touch leaves behind on the picture, could do the same; and on a touch screen a write from a button scrolled the page a screen away from the image. None of them does now: the press keeps the caret where it was, the frame holds the image's reveal-on-click off while a control has the focus, the handle is dragged and for a moment after a touch, and the image is held on the screen after a write. A click on the picture itself still shows its source (#107).

## [0.7.1] - 2026-10-16

### Fixed

- A click on a drawn callout in edit mode puts the caret where the author clicked, in the line of its source that draws the text clicked, rather than at the end of its title line, where the next key was typed. The same holds for a diagram or an embed whose drawing shows text its source writes; elsewhere the caret goes to the end of the block's first line, as before (#102).
- A save the host refuses with choices — another person wrote the note — opens its dialog by itself, rather than turning the status into a small icon the author had to notice and click. Until the author chooses, the note is held: the caret still moves, a key that would write opens the dialog again, and the status says so in `strings.editor.chooseToEdit`, so changes no longer pile up behind saves that are all refused. An alert with choices opens by itself too, and never holds the note (#101).

## [0.7.0] - 2026-10-16

### Added

- `NoteBody` takes `buttons`, one option for every button it draws around a note: *Show Markdown*, *Copy Markdown* and the switch at its top right, and *Copy* in the dialog of *Show Markdown*. `icon`, the default, draws each as its icon alone; `label`, its icon and its word; `responsive`, its word beside its icon on a note at least 560px wide and its icon alone on a narrower one, measured on the note and not on the window, so a host draws MemorySmith's rule of a word on a computer and an icon on a phone. A host moves the threshold with `--markdown-button-words-from`, or a theme's `buttonWordsFrom`. Wherever the word is not drawn or may be hidden it is the button's name and title, the dialog's *Copy* included, which also gets the icon of *Copy Markdown*. `NoteEditor` takes `buttons` too, and the type `NoteButtons` is exported. The playground's `?button=responsive` shows it (#96).

- An image in edit mode is sized where it is drawn: over it, a field with the width it is drawn at, its height following, and a button back to its own size, and at its corner a handle that drags it. Each writes only the dimensions of its notation — `![description|300](address)` (`SPEC.md` §3.14) or `![[photo.jpg|300]]` (§5.7) — and reading draws it at that size. A kept file is offered a size only once it is drawn as an image, and an embed whose pipe holds anything but dimensions is offered none. On a screen with no hover the controls are always shown. `strings.editor` words them with `imageWidth`, `imageOwnSize` and `imageResize` (#98).

### Changed

- The buttons at the top right of a note that is read — *Show Markdown*, *Copy Markdown* and the switch — stay at the top of what is in view while the note is scrolled, as the toolbar does in edit mode, so a reader far down a long note no longer scrolls back to the top to edit or copy it. The text still flows around the place they take at the top of the note (#97).
- The `display` a theme's `modeSwitch` slot receives may also be `responsive` (#96).

### Deprecated

- `modeButton`, which governed the switch alone: `buttons` governs it with the buttons beside it. `modeButton` is still read when `buttons` is left out (#96).

### Fixed

- Typing in edit mode no longer moves the page under the author. Every drawn block — the properties, a callout, a table, an embed — was removed and drawn anew whenever the host rendered with props of a new identity, as one that shows its save's status does on the first key and after each save, and the empty blocks let the page collapse under the caret until they drew. A block made again now keeps its element and is drawn again in it — the same source keeping its React tree, a changed one replacing it at once — so typing removes or adds no block, a host's render with the same meaning redraws none in a way the page sees, and a block that is made anew holds the height it was drawn at until it is drawn. The playground's `?host=unstable` gives the host's functions anew on every render (#99).
- The page in edit mode keeps its height as a note is scrolled, on a phone too. Every line of text tells the editor how tall it is drawn — a heading at its size and with the space above it, a line of text or of code wrapped at the column's width, measured from the theme's own lines — instead of the editor's guess from the text's metrics; a note an embed draws is drawn out of sight as the editor opens, and the page is laid out at its height before the author reaches it; and a block whose height is learned after it was made is laid out at it, its drawing kept. Measured in the playground on a long note (six notes of the notebooks, twice) scrolled once to its end, the page changed by −0.8% on a computer and +1.0% on a phone, where it grew by 1.0% and 10.6% (8% and 23% at 0.6.0). A host's `loadNote` is asked once more for each embedded note when the editor opens (#94).
- The playground keeps the window's width on a phone: a block of code wider than the note scrolls inside it rather than widening the page (#97).

## [0.6.0] - 2026-10-16

### Changed

- The switch between reading and editing is drawn as its icon alone by default, named by its word, like *Show Markdown* and *Copy Markdown* beside it, so the three buttons of a note's corner follow one rule. A host that wants the word beside the icon passes `modeButton="label"`; one that passed `modeButton="icon"` sees no difference. The playground draws the icon alone and `?button=label` the word (#92).

### Fixed

- The page no longer grows under the scrollbar as a note is scrolled in edit mode, because each block the editor draws tells it how tall it will be before it is drawn: the properties by their keys, a callout by its text wrapped at the editor's width, a table by its rows, a rule, a formula and an image by what they draw, and any block drawn once by the height it was measured at, kept when an edit above it moves it and the next time the note is edited. Measured in the playground on a long note scrolled once to its end, the page grew by 27% on a computer and 40% on a phone before, and grows by 8% and 23% now, what is left being the text between blocks and the notes an embed draws, which are not known before they are drawn. An image in edit mode is drawn at the dimensions it declares, with its description alone as its text, as reading draws it (#91).
- A block the editor draws — a callout, a table, an embed, the properties — is no longer left empty when a host function drawn inside it throws, as a `renderLink` returning a router's `<Link>` does outside the router's context: the block shows its Markdown under a notice, `strings.editor.blockFailed`, a click on it opens its source, and the error reaches the console. The documentation of `renderLink`, `renderAttachment` and a theme's slots says that in edit mode they may be drawn outside the host's React tree, and the README's example no longer uses a router's `<Link>` (#90).
- A note scrolled inside a pane of the host no longer makes the page as tall as itself: the root of a note is positioned in `structure.css`, so the live region that announces a ticked box, laid out of the flow, hangs from the note and not from the page, and the page loses the second scrollbar that scrolled nothing (#93).

## [0.5.0] - 2026-10-15

### Added

- Attaching a file shows what the host says while it keeps it, and why it refused it (#88). `attach` receives a third argument, `progress`, which takes `{ message, fraction? }`: the paperclip shows the message on hover and announces it, with how many files wait behind it, and draws a fraction as a bar that fills under it. A promise rejected with an `AttachRefusal`, a plain `{ message }`, has the paperclip say that message instead of *The file was not attached*, until the author opens the paperclip again, whose dialog says it once more. Pasted and dropped files report in the same place. A host that ignores `progress` and rejects with an `Error` sees no difference. `AttachProgress`, `AttachRefusal` and `isAttachRefusal` are exported, and `strings.editor.attachQueued` words the files waiting. The playground reports a file's parts under a simulated save, and `?save=refuse` refuses it.
- A host says why a save of an edit failed, or that one which succeeded left the author something to decide (#86). `onChange`'s promise may resolve with a `SaveOutcome`, which puts the save's status in a new *Alert* state, with its own icon, or reject with a `SaveRefusal`, which keeps *Not saved* with the host's reason in place of *Try again*: each is a title, a message and the actions to choose from, in the host's words. The status's icon opens them in a dialog that never closes by itself; Escape or its × leave the state as it was, and an action closes it and is followed like a save — *Saving…*, then *Saved*, an alert or a refusal. Going back to reading is allowed in *Alert* and blocked in *Not saved*, as before. The types are exported with `isSaveNotice` at `/edit` and as types from the package. A host that answers as before sees no difference. The playground's `?save=alert` and `?save=refuse` show both.
- A note that is only read offers *Show Markdown* and *Copy Markdown* at its top right, without the switch to edit it: reading a note's Markdown and copying it are reading. `NoteBody` takes `actions`, `true` unless a host passes `false` to hide the two buttons, editable or not, for a print, a preview or an embed. The playground's `?editable=0` shows the two buttons and no switch; `?bare=1`, which the comparison screenshots, shows neither (#87).

## [0.4.0] - 2026-10-15

### Added

- A note is edited on the page that draws it (#48). The editor's model is the note's bytes: the page is drawn over them by the reading surface's own parser and components, every change reaches the host whole through `onChange`, and a byte the author did not touch is never rewritten — the frontmatter's order and quoting, a list's marker, a table's spacing, a comment, a construct the specification does not describe. The note is written back with its own line break; one that mixes them opens read-only. CodeMirror 6 is the engine, on the subpath `@memorysmithapp/markdown-renderer/edit` (`NoteEditor`), loaded only when a note is edited; the decision is ADR-006 (#49).
- Every construct is edited in place: inline marks by shortcut and toolbar, a typed delimiter becoming the mark (#52); headings, lists, task lists, quotations and dividers, their notation typed at the start of a line or set from the toolbar, a list started from it on a blank line, the cursor after any marker the toolbar writes before it (#53, #74, #82); links, wikilinks with the host's `suggest` offering names after `[[`, embeds and images drawn until the cursor reaches them, block identifiers shown as markers, a link followed with a modifier held (#54); callouts, their type and folding chosen in place (#55); tables, cell by cell where they stand, an empty cell as easy to click as a full one and a Tab past the last cell adding a row, with rows, columns and alignment from their controls, which keep what was typed in the cell being edited and act on the cell the author was in (#56, #68, #69); code with its language and colours, formulas and Mermaid diagrams with their drawing live below their source (#57); the frontmatter as a form — the name as the title, each key and value by its shape, a list as chips, a date as a date, a boolean as the reader's yes or no that reading draws (#61), a property's type chosen from the icon at its key, a chevron marking it as a menu, for a new property or an existing one whose value is carried over, its removal from a button before its name, always shown, in one column, a list taking item after item with its + or Enter (#70 to #73) — each field rewriting its one entry (#58); footnotes numbered and defined together, comments shown as what they are, raw HTML and unknown notation as source (#59).
- `NoteBody` takes `editable`, which draws a switch between reading and editing at the top right of the note, as its icon or its icon and its word (`modeButton`), in the reader's language (`strings.edit`, `strings.view`); `mode`, `defaultMode` and `onModeChange` let a host control the mode, and `onChange` receives each change. A theme may draw the switch through the `modeSwitch` slot (#51). The icon has a class of its own, `mode-switch-glyph`, so the icon-only form's padding never shrinks it (#60).
- In edit mode the switch keeps its place at the top right and becomes the last control of the toolbar, which grows out of it and shrinks back into it when the note returns to reading, with no motion under `prefers-reduced-motion`; on a phone the tools take the width under the switch, and a row the tools wrap to starts with no separator (#62, #65, #80).
- Beside the switch, in both modes, *Show Markdown* opens the note's Markdown, read-only and exactly as the host has it or receives it, in a modal dialog whose text alone scrolls, and *Copy Markdown* copies it, showing a check; the playground's side panel is gone (#63, #76).
- The toolbar's first button, *Undo all changes*, gives back the note as edit mode opened it, in one change that Undo reverses; it replaces the playground's restore (#67).
- A kept file is drawn by its media type, as MemorySmith's page draws it, where the host gives `fileOf`, which describes it — media type, size, addresses, description: an image, an audio or a video player, or a card with its name, its type in the reader's words, its size, its description, *Open* where a browser shows it — a file kept as `data:` opened as the `blob:` of its bytes, since a browser navigates no tab to `data:` (#79) — and *Download*. A theme may draw it through the `attachment` slot; `renderAttachment` still wins. The playground keeps one sample of each of MemorySmith's sixteen types, with their attributes and their bytes in base64 (#77).
- A fenced code block is highlighted in any language Prism carries: MemorySmith's fifteen at once, as before, and each of the other 282 fetched the first time a note names it, by its identifier or an alias. In edit mode a control at the block's top right chooses its language from all of them, with a search by name or alias, rewriting only the fence's info string; a code block the toolbar or the menu inserts opens it. The playground carries a notebook of code samples, one note per language highlighted at once and four loaded on demand (#84).
- A callout marked `+` or `-` folds in the default theme: its title, or its type's word, is the control that opens and closes it, with a chevron that turns, open at first for `+` and closed for `-`, in both modes; a callout with no mark is drawn as before (#83).
- A right-click on the text in edit mode opens the editor's menu where the author is: Format when there is a selection, Insert, and Edit's cut, copy and paste, each with its shortcut, from the toolbar's own commands; Shift+F10 and the context-menu key open it at the cursor, and Shift keeps the browser's menu (#81).
- The toolbar's paperclip opens a dialog with three ways in (#78): a file from the computer, given a name and a description that the host's `attach` receives with it; a file the notebook keeps, listed by the new host member `files` and found by name or description; an image at a web address, written as `![name](address)`. The playground keeps the notes saved and the files attached in this browser, so both survive a reload, and its sidebar discards them.
- A file is attached in edit mode, by pasting or by dropping it, where the host gives `attach`, which keeps it and answers its name; the editor embeds it as `![[name]]`, and says on its button while the host keeps it or when it could not. The playground keeps attached files for the session, as `?save=` asks (#75).
- The editor says whether the last change was saved: when `onChange` answers with a promise, an icon before the switch — a turning loader, a check, an alert that tries again when clicked (#66) — its word in its title and told to a screen reader, in a slot of one size so the toolbar never moves. Going back to reading waits for a save in flight and stays in edit when the last save failed, the switch shaking once. A note the host passes back after saving is not applied over what the author typed since. The playground's `?save=` applies to edits as to ticks (#64).
- The words of the editor are `strings.editor`, each one a host leaves out in English; `strings.editUnavailable` says why a note opens read-only.
- The playground edits any note; `?editable=0` hides the switch and `?button=icon` draws it as its icon alone (#50, #51).
- A task box shows its save on the item itself: when the host answers `onToggleTask` with a promise, the item is locked under *Updating…*, its box showing the state being written, until the promise settles; a save that fails returns the box to the state its source holds and the item says *Not saved* for a moment. Ticks reach the host one at a time, and a polite live region tells whoever hears the page. The words are `strings.updating`, `strings.notSaved` and `strings.saved`; the `taskBox` slot is handed `pending` and `failed`; a host that answers with nothing keeps today's page. The playground simulates a save with `?save=slow`, `fail` or `random` and `&delay=<ms>` (#47).

## [0.3.2] - 2026-10-15

### Fixed

- A link in a callout title is underlined, so it reads as a link whatever the colour of the callout: in a blue callout — `note`, `info`, `todo`, and every type the theme does not name, such as `[!regra]` — the title is drawn in the accent, at the weight of a wikilink, and a link in it could not be told from the title around it. A pending link keeps its dashed rule. The underline is two public properties, `--markdown-callout-title-link-decoration` and `--markdown-callout-title-link-offset`, which a theme sets as `calloutTitleLinkDecoration` and `calloutTitleLinkOffset` (#45).

## [0.3.1] - 2026-10-14

### Changed

- The demonstration notebooks show a callout title holding bold text, in the red-wine protocol and the March exercise, and a callout of a type outside A–Z, `[!atenção]`, in the protocol; the comparison with MemorySmith lists both notes as deliberate differences (#42, #43).

### Fixed

- An empty fenced block is an empty block of code, with a language or without one, where one that named a language drew the word *undefined*; an empty block keeps the height of one line, so its *Copy* button sits inside it instead of over its edge (#38).
- An embed of a section runs to the next real heading of its level or higher: a `# ` line inside a fence of the section, such as a shell comment, is code and no longer ends the cut, which used to leave the section's code block empty (#40).
- A link to a block, `[[note#^identifier]]`, keeps its label as typed, identifier included, where the label lost its `^identifier` to the rule that takes a block identifier off the page: that rule now reads the end of a block — a paragraph, a heading, a table cell — and never the end of a link or another inline inside it (#39).
- A note whose `name:` carries `#`, `[`, `]` or `|` has no name on the page and in `diagnose` too, as `SPEC.md` §5.3 says and MemorySmith reads it: `name: Incident #4711` used to be drawn as the note's title and raise nothing, and now draws *Unnamed note* and raises `name-unusable`. `SPEC.md` §6.2 now says the subset has no comments, so a ` #` is a character of the value it is written in, with a conformance case for a name and one for an attribute (#41).
- A callout whose title holds bold or other inline markup draws its title as one sentence beside the icon, wrapping as a paragraph does, where each run of it used to be a column of its own; the words of a title travel in one element, `.callout-title-text` (#42).
- A callout type is a word of any script, as `SPEC.md` §7.1 says: `> [!atenção]` is a callout titled *Atenção* where it used to be a quotation beginning with its marker, a type written decomposed is the type written composed, and the specification now says so in words, with a conformance case for a type outside A–Z (#43).

## [0.3.0] - 2026-10-14

### Added

- `diagnose`, at `@memorysmithapp/markdown-renderer/diagnose`: a host hands it a note and gets the notices of it — where the page will not show what was typed, and what the note lacks — each with a stable code, a severity (`notice` or `hint`), the section of the specification behind it and its place as lines and columns. It never refuses a note, reads it through the same parser and plugins as `NoteBody`, runs with no DOM and no React, reports pending links only against the notebook the host describes, and loads Mermaid only for a note with a diagram (#35).
- The specification declares the notices an implementation may report (`SPEC.md` §7.13): eighteen codes, in `SPEC.md` and in `spec.json` as `notices`, each raised by a conformance case, which may now list the notices its input raises; the checker holds the table, the data and the suite together (#35).
- The headings of a body form an outline that SHOULD start at level one and descend one level at a time (`SPEC.md` §3.3); the name of a note is not a level of it, and an outline that breaks this is a notice, never an error (#35).

### Fixed

- A comment is hidden whatever it holds — inline markup, raw HTML, a wikilink, an embed, a footnote reference, blank lines and the blocks between them — where it used to be drawn whole, markers included, unless it sat inside one run of text; a comment on lines of its own leaves no empty paragraph, and a task box inside a comment is no box, so the boxes after it keep their ordinals. MemorySmith's reading page carries the defect, and the renderer now differs from it there (#36).

## [0.2.0] - 2026-10-13

### Added

- Themes: `defineTheme` and a `theme` prop that takes a theme a host writes in its own project, at three levels it may mix — properties written on the root as `--markdown-*`, now naming every value the stylesheet reads, metrics, headings, quotations, tables and callout icons included; its own CSS, scoped by the root class `markdown-theme-<name>`; and twelve slots, React components called with the notation already interpreted — with `scheme` choosing light or dark. MemorySmith's look is the theme `default`, and `theme="light"` and `theme="dark"` keep meaning it (#28).
- The stylesheet is `structure.css`, what every theme needs, and `theme-default.css`, MemorySmith's look; `styles.css` is the two together, as before (#28).
- A note's frontmatter is drawn, as the theme decides: `NoteBody` reads it by the shapes of the specification (`readProperties`) and hands it to the theme's `properties` slot; the default theme draws `name` as the note's title and every other entry above the body — lists as chips, booleans in the reader's words, dates as written — with a `[[wikilink]]` in a value drawn as a link the host resolved. A theme whose slot draws nothing keeps a note's body alone, as MemorySmith's page does (#29). The default theme draws it as MemorySmith's note page does — the title always, *Unnamed note* when there is none, and a block that folds under *Properties*, with no card, the reserved keys first, an icon per key by the shape of its value, MemorySmith's chips, dates in the reader's locale (`strings.locale`), and Markdown links and web addresses in values as links, with each key's icon on the key's first line when its value wraps, where MemorySmith's page centres it on the row (#34) — and the comparison with MemorySmith now covers the title and the properties and finds them identical (#30).
- The playground picks the theme and the scheme in its sidebar and its address, among the default theme and three example themes that live only there: `sepia`, properties alone; `docs`, its own CSS; and `terminal`, slots with icons from `lucide-react`; each draws the note's title and properties its own way, `terminal` as the YAML it is (#28, #29).

### Changed

- The demonstration notebooks show code and footnotes where each would write them: `sql`, `bash`, `diff`, `yaml` and `json` in the payments runbook and objective, `python` and `yaml` in the red-wine protocol (the `yaml` inside a callout), a `promql` fence the renderer draws as typed, fences with no language, and several footnotes per note, one cited twice and a numeric label cited before a smaller one (#32).
- The demonstration notes and the `TEMPLATE.md` of each folder start their body at a first-level heading, under the title `name:` gives, since a body may start at any level; the five notes that already started at `#` keep showing that a heading never names a note (#31).
- `NoteBody` no longer leaves the frontmatter off the page: decision 4 of #1 is superseded for it by ADR-004, and a host that already draws properties gives a theme whose `properties` slot draws nothing (#29).
- The root of a note carries the class `markdown-theme-<name>` beside `markdown`, and a callout written with a fold marker carries it as `data-fold` (#28).

### Fixed

- The footnotes of a note an embed cuts keep the space above them that the section of any note takes; drawn in a pass of their own, they lost it to the rule that takes the top margin off a run's first block (#32).
- The comparison's reference page keeps MemorySmith's pane within a phone's width, as MemorySmith's application does, where a long line of code used to widen it (#32).

## [0.1.2] - 2026-10-13

### Fixed

- `SDLC.md` §10 says the trusted publishers allow `npm publish`, as the workflow needs: without that permission npm refuses the workflow's publish instead of staging it, which is what the release of v0.1.1 met; the section also says a new trusted publisher expires unless it publishes within two days (#22).
- `pnpm run quality` reads only the Markdown files git tracks or would track, so it passes locally after `pnpm --filter playground compare` has left MemorySmith's checkout in the tree, instead of reading that checkout's documents as this repository's (#23).

## [0.1.1] - 2026-10-13

### Fixed

- `NoteBody` draws a footnote whose reference and definition an embed separates: a note an embed cuts numbers its footnotes once, in the order of the note, with ids that never repeat, and draws their one section at its end, below its last embed too, where MemorySmith's reading page draws the reference as its characters; a way back reaches a reference in another run (#20).
- `.gitignore` ignores the tarballs `pnpm pack` leaves in a package during the first publish, so they cannot be committed by accident (#21).

### Changed

- `SDLC.md` §10 says that the first publish needs two-factor authentication on the owner's npm account, and that a version the workflow publishes is staged until the owner approves it on npmjs.com, with the trusted publisher's settings as configured (#22).

## [0.1.0] - 2026-10-12

### Added

- A pnpm workspace with the packages `@memorysmithapp/markdown-spec` and `@memorysmithapp/markdown-renderer` under `packages/`, built with TypeScript and tested with Vitest, configured once at the root (#3).
- `@memorysmithapp/markdown-spec` carries the MemorySmith Markdown Specification brought from the main repository at `4b67c7e`: `SPEC.md`, `spec.json` and its schema, the conformance suite and its checker, exported at `./SPEC.md`, `./spec.json`, `./conformance.json` and `./schema.json`; the `url` of `spec.json` names `SPEC.md` at the tag of the version, and the checker fails when it does not (#4).
- `@memorysmithapp/markdown-spec` ships the TypeScript types of its data and typed entry points, `import { spec, cases } from '@memorysmithapp/markdown-spec'`, with a test that compiles the data against them (#5).
- `@memorysmithapp/markdown-renderer` exports `NoteBody`, which draws the body of a note through MemorySmith's reading-page pipeline — newlines normalised, `remark-gfm` with `singleTilde: false`, no raw HTML, the address filter, footnotes and image dimensions — under a typed host contract: `resolve`, `keeps`, `renderAttachment`, `renderLink` and `strings`, with safe defaults (#6).
- `NoteBody` draws callouts titled in the host's words, marked text, comments off the page, block identifiers off the page, and mathematics through KaTeX, with the dollar rule that keeps `R$100 e o frete R$200` a sentence (#7).
- `NoteBody` draws code as MemorySmith does: `mermaid` fences as diagrams through a lazily imported Mermaid that shows its source when it fails, fifteen languages highlighted into React elements, and every fence in a frame with a Copy button that copies the bytes as typed; `theme` picks Mermaid's theme, and `katex` is a peer dependency for its stylesheet (#8).
- `NoteBody` resolves wikilinks as MemorySmith does — a literal name after NFC, nothing inside code touched, a pending link drawn as such, a choice in place when several notes answer through the host's `reaches` and `choose` — draws a file the notebook `keeps` only for an embed, through the host's `renderAttachment`, and says under the body which hosts a note's images fetched from; `splitFrontmatter` and `remoteImageHosts` are exported for hosts (#9).
- `NoteBody` draws embedded notes in place — a whole note, a section or a block, with the note they came from named under them — from the body the host's `loadNote` gives, one level deep, at most ten per note, and as a link inside a table cell or code (#10).
- `NoteBody` draws task boxes that report the ordinal of the ticked box through `onToggleTask` when the host makes the note `writable`, and exports `toggleTaskAt`, `taskCheckedAt`, `taskBoxes` and `ordinalAt`, so the host applies a tick as a one-character change; a box inside a callout keeps an ordinal of its own, which MemorySmith's reading page does not give it (#11).
- `@memorysmithapp/markdown-renderer/styles.css`, the stylesheet of MemorySmith's reading surface scoped under `.markdown`, with its colours, faces and radii as `--markdown-*` custom properties in a light and a dark theme, picked by the `data-theme` the root of a note carries from `theme`; the root draws what sits beside the runs of text — an embed, a pending embed, the notice of remote images — under the body's line height, as MemorySmith's page does (#12, #15).
- Every `reading-surface` entry of the specification is asserted by the renderer's conformance test, reading the entries from `@memorysmithapp/markdown-spec`, or listed in the exported `DELEGATED_TO_THE_BASE_PARSER`; an entry in neither fails the build (#13).
- The demonstration notebooks `continuity-engineering` (en-US) and `enologia` (pt-BR), brought from MemorySmith's history at `9dbc682` with a footnote added to each, the one notation they lagged on, and three fixture images they draw; a test guards that each shows every declared notation and none the specification does not declare (#14).
- A playground, a private Vite page of the workspace that draws any note of the two notebooks with the renderer under an in-memory host, in light and dark (#14).
- `pnpm --filter playground compare`, which draws every note of the demonstration notebooks with MemorySmith's own reading surface at `4b67c7e` and with the renderer, in light and dark, at a desktop and a phone width, and compares the images: the 56 pairs are identical (#15).
- The workflow `Release` publishes both packages to npm after it writes the tag, through trusted publishing with provenance and no token, by `scripts/publish.mjs`: only on a release, only the version of the tag, failing when that version exists already, and leaving a package npm has never seen for the owner's first publish, whose steps `SDLC.md` §10 lists (#16).
- Both packages are complete for npm — description, keywords, homepage, repository, `files`, `exports` and types, a `README.md` and a `LICENSE` each — and `Quality` checks with `npm pack --dry-run` that each ships exactly the files meant to ship (#16).
- A seventh check in `Quality`: every package of the workspace has the root's `version`, and a package not marked private declares public access; the workflow also installs, builds, type-checks and tests the packages (#3).

### Changed

- The repository adopts `memorysmithapp-template` v0.2.1: `AGENTS.md`, `README.md` and `package.json` name `memorysmithapp-markdown`; `PRD.md` and `ARCHITECTURE.md` keep their skeletons and the description of the parts kept; the version restarts at `0.1.0` and the changelog names this repository (#2).

### Fixed

- `Quality` check 4 reads a footnote definition, `[^label]: text`, as prose instead of as a link definition pointing at its first word (#14).

[unreleased]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.16.1...HEAD
[0.16.1]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.16.0...v0.16.1
[0.16.0]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.15.1...v0.16.0
[0.15.1]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.15.0...v0.15.1
[0.15.0]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.14.0...v0.15.0
[0.14.0]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.13.2...v0.14.0
[0.13.2]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.13.1...v0.13.2
[0.13.1]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.13.0...v0.13.1
[0.13.0]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.12.1...v0.13.0
[0.12.1]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.12.0...v0.12.1
[0.12.0]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.11.2...v0.12.0
[0.11.2]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.11.1...v0.11.2
[0.11.1]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.11.0...v0.11.1
[0.11.0]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.10.2...v0.11.0
[0.10.2]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.10.1...v0.10.2
[0.10.1]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.10.0...v0.10.1
[0.10.0]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.8.5...v0.9.0
[0.8.5]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.8.4...v0.8.5
[0.8.4]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.8.3...v0.8.4
[0.8.3]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.8.2...v0.8.3
[0.8.2]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.8.1...v0.8.2
[0.8.1]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.8.0...v0.8.1
[0.8.0]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.7.1...v0.8.0
[0.7.1]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.7.0...v0.7.1
[0.7.0]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.3.2...v0.4.0
[0.3.2]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.3.1...v0.3.2
[0.3.1]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.1.2...v0.2.0
[0.1.2]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/memorysmithapp/memorysmithapp-markdown/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/memorysmithapp/memorysmithapp-markdown/releases/tag/v0.1.0
