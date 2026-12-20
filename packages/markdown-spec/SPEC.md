# The MemorySmith Markdown Specification

A specification of the Markdown a knowledge notebook is written in: plain `.md` files, linked to each other, written by people and by agents, and read by software that has to build a graph and an index out of them without deciding what the content means.

---

## 1. Scope

### 1.1 What this document is

This specification defines **which notation a conforming implementation reads, and what it does with it**. It profiles CommonMark, GitHub Flavored Markdown and the tools that established the rest — chiefly Obsidian, and MemorySmith's own search for the language of a query — and every form specified here was taken from one of them but one: the justified column of a table, which GFM has no form for and §4.1 declares as this specification's own. §2 names each source, this specification included for that one form.

It is also **self-contained**. §3 and §4 state every block and every inline the specification accepts, with the form as it is typed and what it produces, so that writing a note, or implementing one, does not mean reading three specifications side by side with a finger in each. Where this document and the source a form was taken from disagree, the source governs (§2.1).

The specification covers four things and nothing else:

1. Which blocks and inlines it accepts, with the form as it is typed and what it produces (§3, §4).
2. Which MemorySmith notations it reads, and their **observable effect** (§5 to §7).
3. What happens to notation this document does not describe (§8).
4. How all of that is published as data, and proved (§9, §10).

The list is the specification. Most of what goes wrong when writing into a knowledge base is not a notation typed wrongly, it is a notation the author believed in — a link that was expected to become a connection, a line of metadata that was expected to become a category — and the answer to every one of them is the same: **if it is not described here, it is not read.** One rule, stated once, covers every form of every other dialect at once, which no list of refusals could ever do.

### 1.2 What this document is not

It does not specify storage, transport, authentication, an API or a file layout. It does not specify how a notebook is organised, what a note should contain, or which frontmatter attributes a given notebook ought to use. Those belong to the notebook, never to the format.

### 1.3 Requirement keywords

The keywords **MUST**, **MUST NOT**, **SHOULD**, **SHOULD NOT** and **MAY** are to be interpreted as described in [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119).

### 1.4 Roles

An implementation may take any of three roles, and conformance is stated per role:

| Role | What it does | Conformance means |
|---|---|---|
| **Reader** | Renders a note for a person | It renders every notation of §3, §4 and §7 as specified |
| **Indexer** | Derives links and attributes from a note | It extracts exactly what §5 and §6 specify, and nothing from anywhere else |
| **Writer** | Produces notes | It emits only notation this specification declares |

An implementation MUST state which roles it claims. An implementation that claims the Indexer role MUST NOT derive meaning from any part of a note other than the two readers defined in §5 and §6.

---

## 2. Reference sources

Every form this specification declares was taken from somewhere, and the places it was taken from are named once here and cited again on each form that came from them. Three forms were taken from nowhere, because no source has them, and this specification is their source: the row for them says so. §4.1 states the first as what it is, an extension of GFM's delimiter row; §7.17 states the other two, the `Figure:` and `Equation:` captions, as what they are, Pandoc's `Table:` form carried over to kinds no source captions that way.

| Source | What it established | Declared in |
|---|---|---|
| [CommonMark 0.31.2](https://spec.commonmark.org/0.31.2/) | Blocks and inlines | §3 |
| [GFM 0.29-gfm](https://github.github.com/gfm/) | Tables, task list items, strikethrough, extended autolinks, disallowed raw HTML | §4 |
| [Obsidian](https://help.obsidian.md/syntax) | The wikilink and its alias, anchor, embed and block forms; callouts; marked text; comments; block identifiers; footnotes; the `{{variable}}` of a template; the `query` block that draws what a query returns in place of itself | §5, §7 |
| [MemorySmith's search](https://github.com/memorysmithapp/memorysmithapp/blob/main/memorysmith-backend/services/discovery/src/domain/SearchQuery.ts) | The query language: terms, phrases, negation, `OR`, groups, fields and the intervals over a date | §6 |
| [MyST Markdown](https://mystmd.org/guide/syntax-overview#directives) | The directive: a colon fence, `:::{name}`, that holds blocks, with its options in a `---` block at its start | §7.16 |
| [Pandoc](https://pandoc.org/MANUAL.html#extension-table_captions) | The caption of a table: a paragraph that starts with `Table:` beside it | §7.17 |
| [pandoc-crossref](https://lierdakil.github.io/pandoc-crossref/#code-block-labels) | The caption of a code block: a paragraph that starts with `Listing:` beside it, which its `codeBlockCaptions` reads | §7.17 |
| [Docutils](https://docutils.sourceforge.io/docs/ref/rst/directives.html#table-of-contents) | The `contents` directive, which MyST inherits: a table of contents that lists the headings of the document it is written in, to a `depth` | §7.17 |
| This specification | The justified column of a table, `;---;` in the delimiter row; the caption of a figure, `Figure:`, and of an equation, `Equation:` | §4.1, §7.17 |

Obsidian is a source and not an authority. It publishes documentation rather than a versioned specification, so it carries no version above, and where it and this document differ **this document governs** — the opposite of the precedence CommonMark and GFM hold in §2.1. This specification is not *Obsidian compatible* and does not undertake to follow it; Obsidian is where a form was established and where its established meaning can be checked.

Two other lineages are named where the form they established is specified: the `---` frontmatter block, which is Jekyll's (§6), and the alert form of the callout, which is GitHub's (§7.1).

A source is where a form was established and where its parsing detail lives. It is not a tier this document is built out of, and an implementation is never asked to support a source *in full*: what it is asked to support is the notation this document lists.

### 2.1 What a source governs, and what it does not

Where this document and the source a form came from disagree on what a sequence of characters means, **the source governs and this document is in error**. That is a bug to report here, and never a licence to parse differently.

This document does not reproduce a source. It does not carry the flanking rules for emphasis, the seven kinds of HTML block or the tables of Unicode punctuation: it says what an author types and what comes out, and points at the source for the rest. An implementation is written against the source; a note is written against this.

What no source can give is the place where a form meets the rest of this specification, and that is what §3 and §4 add. A fenced code block is CommonMark, and that a `[[link]]` inside one produces no edge is §5.6. A block quote is CommonMark, and that one beginning `[!warning]` is a callout is §7.1. CommonMark admits raw HTML, and that a Reader here MUST NOT render it is §7.9 — a security boundary, and the one place this specification narrows a source rather than following it. GFM's delimiter row admits colons and dashes, and that `;---;` is one more delimiter cell, of a justified column, is §4.1 — the one place this specification extends a source rather than following it. Each crossing is stated where an author meets it, and again in the section that governs it.

From §5 onward no source stands above this document. That is where implementations of Markdown usually diverge in silence, and every form there is stated with a syntax, an example and an effect, with a machine-readable counterpart in [`spec.json`](spec.json) and at least one case in the [conformance suite](tests/).

---

## 3. Blocks and inlines

A note is a Markdown document. This section states every block and every inline the specification accepts, with the form as it is typed and what it produces. All of them were established by [CommonMark 0.31.2](https://spec.commonmark.org/0.31.2/), which is where their parsing detail lives (§2.1). An implementation MUST support every form listed here, and MUST NOT require an extension of its own to obtain any of it.

None of this notation produces an edge, an attribute or an index entry. It is structure and display. The two readers that derive meaning are §5 and §6, and they are the only ones.

A document is parsed in two passes: **block structure first**, then inline content inside the blocks it found. That order is not an implementation detail, it decides what a character means. A `[!warning]` inside a fenced code block is code because the fence was resolved first (§7.1), and a `[[wikilink]]` inside a code span is text for the same reason (§5.6).

### 3.1 Paragraphs and blank lines

Consecutive lines of text are one paragraph. One or more blank lines end it; a blank line is a line holding nothing but spaces or tabs.

```markdown
This is one paragraph,
written over two lines.

This is a second.
```

Up to three leading spaces on a line are ignored — four open an indented code block (§3.7). Trailing spaces are stripped, unless there are two or more of them, which is a hard line break (§3.17).

A paragraph is also the unit a block identifier names: `^article-75` at the end of one names that block, and that is §7.7.

### 3.2 Backslash escapes and character references

A backslash before any ASCII punctuation character makes that character literal.

```markdown
To name the forms without invoking them: \[\[wikilink\]\], \=\=marked\=\=, \%\%comment\%\%, \$formula\$, \{{parameter}}.
```

A backslash before anything else is a literal backslash. Escapes have no effect inside code spans, code blocks, autolinks or raw HTML — there is nothing to escape from.

Named and numeric character references are recognised wherever a literal character is: `&amp;`, `&copy;`, `&#35;`, `&#X1F600;`. Only the [HTML5 named references](https://html.spec.whatwg.org/multipage/named-characters.html) are valid; anything else stays as it was typed.

A backslash also stops a line from becoming something it was not meant to be. The escape goes before the character that carries the meaning, not before what precedes it:

```markdown
1\. Not a list item, just a sentence that starts with a number.
```

**A Writer escapes more here than in plain CommonMark**, because this specification gives meaning to characters CommonMark leaves alone: `[[`, `![[`, `==`, `%%`, `$`, `{{` and a trailing `^`. The last of those is the only one whose meaning depends on **position** rather than on the characters themselves (§7.7). Whatever is meant literally SHOULD be escaped or put in a code span. A notation invoked by accident is the failure this specification exists to prevent, and it is as easy to commit while writing prose as while writing a link.

### 3.3 Headings

Two forms, both normative and interchangeable at their levels. **ATX**: one to six `#`, a space, the text. A closing run of `#` is optional and discarded.

```markdown
# Level one
### Level three
##### Level five #####
```

**Setext**: a line of `=` (level one) or `-` (level two) directly under a paragraph.

```markdown
Level one
=========

Level two
---------
```

**A heading has a slug**, which is what a link inside the note lands on: the heading's text in lower case, its letters with their marks, its digits, `-` and `_` kept, each space a `-`, and anything else dropped, as GitHub slugs a heading. A repeat takes `-1`, `-2` in the order the note is read, so `## Notes` twice is `notes` and `notes-1`. `[the vote](#deliberações)` leads to the heading `# Deliberações` of the same note, and is no edge (§5.2): it names no note. A Reader MAY prefix the id an element carries on its page, so it never meets one of the page around the note, provided a link written as `#slug` still lands on its heading. The **outline** of a note is its headings at the top level of its body, outside a quote, a callout, a list and code: what §7.13 examines and what a contents lists (§7.17).

Headings are what an anchor points at: `[[Target note#Section]]` names a heading of the target, and §5.2 keeps it for display without letting it change which note is resolved. **A heading never names a note**, at any level: a note is named by the `name:` of its frontmatter and by nothing else (§5.3).

**The headings of a body form an outline, and it SHOULD be whole**: the first heading of the body is level one, and a heading goes down at most one level from the heading before it — `#` then `###` with no `##` between skips a level. Going back up any number of levels ends sections and is never a skip. Only the headings at the top level of the body count, outside code: a heading inside a quote, a callout or a list is part of that block, and an embedded note has an outline of its own. A style block (§7.16) is no such block: it sets how a passage looks, and the headings it holds count as if it were not there, so a block around the whole body keeps the note's outline. The name of a note is not a level of it — it names the artifact, and how a Reader presents it is the Reader's choice — so the body's `#` is the first level whatever is drawn above it. An outline that breaks this is a notice (§7.13), never an error: the note opens and draws as written.

A `#` that is not opening a heading is not a subject either: `#procurement` in the middle of a line is plain text, because nothing in this document describes it (§8).

### 3.4 Thematic breaks

Three or more `*`, `-` or `_` alone on a line, spaces between them allowed.

```markdown
---
***
___
```

`---` is context-dependent, and all four readings are correct in their place: on the **first line of the file** it opens frontmatter (§6.1), on the **line right after a `:::{style}` fence** it opens that block's options (§7.16), **directly under a paragraph** it is a level-two setext heading (§3.3), and **anywhere else** it is a thematic break. The options of a style block are read as frontmatter is, so their last line, above the `---` that closes them, is never a heading. One blank line is what separates the second reading from the third:

```markdown
The general rule ends here
---
```

is a heading, and the same three characters with a blank line above them are a break.

`- - -` could also be read as a bullet item holding `- -`. It is not: a thematic break wins over a list item.

### 3.5 Block quotes

`>` at the start of the line, with an optional space after it. A block quote holds any block, including other block quotes.

```markdown
> A quotation.
>
> > Nested.
```

A block quote whose first line begins with `[!type]` is a callout (§7.1). That is display and nothing else: to a parser that does not know the convention it stays an ordinary block quote, which is why it degrades gracefully everywhere else the file is opened.

### 3.6 Lists

A bullet item starts with `-`, `+` or `*`. An ordered item starts with a number of at most nine digits followed by `.` or `)`.

```markdown
- one
- two
  - nested, indented to the content column of its parent

1. first
2. second

7) a list that starts at seven
```

The number of the first item sets where the list starts; the numbers of the rest are ignored, so a list written entirely with `1.` numbers itself correctly. Changing the marker character starts a **new list**, which costs an author a list without any visible sign:

```markdown
- one list
* a different list, because the marker changed
```

A list is **tight** when no blank line separates its items and **loose** when one does; a loose list wraps each item in a paragraph, which is the whole of why blank lines between items change the spacing. Continuation content of an item is indented to the column where that item's text began.

An item whose text begins with `[ ]` or `[x]` is a task list item, which is GFM and is §4.2.

### 3.7 Code blocks

**Fenced**, with three or more backticks or tildes, closed by a fence of at least the same length and the same character:

````markdown
```sql
select 1;
```
````

The word after the opening fence is the **info string**, and by convention it names the language. `mermaid`, `table`, `contents` and `properties` are the info strings this specification attaches a rule to (§7.2, §7.15, §7.17, §7.18). Every other code block, fenced or indented, is a **listing**, which a contents numbers and lists, and which a `Listing:` paragraph after it captions (§7.17). A tilde fence may carry backticks in its info string; a backtick fence may not.

Because a fence closes only on the same character at the same length or longer, **a fence nests**: an outer fence uses more characters than any fence inside it, or a different character. That is the only way to write a code block holding a code block, which is what documenting this specification requires — and it is how the examples in this document are written.

A fence opens at the start of a line — indented up to three spaces within its block quote or list item — and nowhere else, so three backticks in the middle of a sentence or inside a code span open nothing. It closes on a line holding the run and nothing after it but spaces, so a line that carries an info string never closes a block. A fence that never closes runs to the end of the document.

**Indented**, with four spaces or one tab:

```markdown
    an indented code block
```

Nothing inside a code block is parsed: no emphasis, no links, no wikilinks, no callouts, no frontmatter. That is what lets this document write its own notation down without invoking any of it, and §5.6 makes it binding on an Indexer. The `table` block is the one whose lines are read, as keys and nothing else (§7.15).

### 3.8 Link reference definitions

A definition binds a label to a destination, and is not rendered where it stands.

```markdown
[the act]: https://example.org/lei-14133 "Optional title"

The rule is in [the act], and stated again in [the act][].
```

Labels match case-insensitively and collapse internal whitespace. The definition MUST be in the same document as the reference; a reference with no definition renders as literal text, brackets and all.

A label that begins with `^` is not a label. `[^1]: Wikipedia.` has the shape of a definition and is a **footnote** (§7.12): it binds no destination, and `[^1]` in the text is no reference link. Read as one, its first word became the destination of a link.

### 3.9 HTML blocks

A line that begins with `<` and a recognised tag opens an HTML block, whose content CommonMark does not parse as Markdown.

```markdown
<div class="note">
  Raw, and *not* emphasised.
</div>
```

**The block structure is CommonMark's; what a Reader does with the result is not.** §7.9 declares raw HTML unrendered, as a security boundary, and it is the one place this specification narrows its base instead of extending it. The bytes are kept and returned as written; an Indexer derives nothing from them; a Writer SHOULD NOT emit them.

### 3.10 Inlines, and what binds tighter than what

Inside every block that holds text, inline notation is resolved in a fixed order. Code spans, autolinks and raw HTML bind tighter than emphasis; emphasis binds tighter than the text of a link; and a link MUST NOT contain another link.

```markdown
*emphasis holding `a * code span` inside it*
```

The `*` inside the code span is a literal asterisk: the span was resolved before emphasis was considered. Every "why did that not work" in Markdown is this rule, and every MemorySmith notation obeys it too.

### 3.11 Code spans

One or more backticks, closed by a run of exactly the same length.

```markdown
`code`   ``a span containing a ` backtick``
```

One leading and one trailing space are stripped when both are present and the content is not all spaces, which is how a span can begin or end with a backtick. A code span is where an author writes notation without invoking it — `[[Lei 14.133]]` in a span is an example of a link and not a link — and §5.6 makes that binding on an Indexer.

### 3.12 Emphasis and strong emphasis

```markdown
*emphasis*   _emphasis_   **strong**   __strong__   ***both***   ___both___
```

Two characters and three lengths. One delimiter is emphasis, two are strong emphasis, and **three are both at once**: `***a***` and `___a___` are emphasised and strong together.

Emphasis **nests**. `**Bold text and _nested italic_ text**` is strong emphasis holding emphasis, and the inner form is written with the other character because a run of the same one would close the outer delimiter instead of opening an inner one.

`_` does not open or close emphasis inside a word, so `snake_case_name` is one word. `*` does, so `un*frigging*believable` works. The full flanking rules are CommonMark's; the working rule for a Writer is `*`, `**` and `***`, with the underscores kept for the inner delimiter of a nested form.

`___` alone on a line is a thematic break and not emphasis (§3.4). Blocks are resolved before inlines, so that line never reaches the inline pass — the same order that makes a `[!warning]` inside a fence code (§7.1) and a `[[wikilink]]` inside a code span text (§5.6).

Marked text, `==highlight==`, is not emphasis and not CommonMark. It is §7.5.

### 3.13 Links

Inline, with an optional title:

```markdown
[the text](https://example.org/page)
[the text](https://example.org/page "a title")
[the text](</a destination with spaces>)
```

Reference, in three forms — full `[text][label]`, collapsed `[label][]`, shortcut `[label]` — resolved against a definition (§3.8).

A destination may be bare, in which case its parentheses must balance, or wrapped in `<>`, in which case they need not. A title goes in `"`, `'` or `()`.

Whether a link becomes an edge is decided in §5.2, by the destination and by nothing else. The text of a link never takes part in resolution.

### 3.14 Images

An image is a link with `!` in front of it.

```markdown
![alt text](image.png "a title")
![Engelbart|100x145](engelbart.jpg)
![Engelbart|100](engelbart.jpg)
![Engelbart|50%](engelbart.jpg)
```

The alt text is the description of the image and a Reader MUST NOT drop it.

**A `|` inside the alt text separates the description from the image's dimensions.** What precedes it is the description and MUST NOT be dropped; what follows it is not description and MUST NOT be rendered as text. The dimensions are `width` or `width x height`, in CSS pixels, written as digits and nothing else: `100` sets the width and keeps the aspect ratio, `100x145` sets both.

**A width may also be a share of the page**, `N%`, where `N` is a whole number from 1 to 100 written as digits and nothing else. It is a share of the width the note is read at — the column of the page, or the cell or the callout the image stands in — and the height follows the image's own ratio. It is a **maximum**: the image is drawn at its own width when that is narrower, so `|100%` fills the column with a large picture and never enlarges a small one, which would blur it. There is no height in percent and no mixed pair: a share of the height means nothing on a page that scrolls, and a fixed height under a relative width distorts the image, so `50%x180` and `300x50%` are not dimensions, and neither are `0%`, `150%`, `33.3%` or `50 %`.

A value after the pipe that is none of these is **not a dimension** — it stays part of the description, because silently deleting what an author wrote into an accessibility label is the worse of the two failures.

A `!` in front of a **wikilink** is a different thing entirely: `![[target]]` is the embed of §5.7, and there the dimensions go inside the brackets — `![[engelbart.jpg|100x145]]`, `![[engelbart.jpg|50%]]`. The same pipe means the alias of §5.1 when the target is a note, and that crossing is §5.8.

An image whose destination has no scheme and does not begin with `//` names a file the notebook keeps, by the last segment of its path: `![Curva|300](../assets/curva-2026.png)` is the kept file `curva-2026.png`, drawn at 300 pixels, and §5.8 says how it is found and what is drawn when nothing is kept under that name. A destination naming a host makes this image a request to that host when the note is opened, and what a Reader may and may not do about that is §7.10.

### 3.15 Autolinks

An absolute URI or an email address between angle brackets.

```markdown
<https://example.org/page>   <someone@example.org>
```

GFM extends this to bare URLs and addresses written without brackets (§4.4). Neither form is ever an edge (§5.2).

### 3.16 Raw inline HTML

An HTML tag written inline is a tag to CommonMark: `<abbr title="Recovery Time Objective">RTO</abbr>`. Everything in §3.9 applies to it, §7.9 included — a Reader shows it as text.

### 3.17 Line breaks

A line ending inside a paragraph is a **soft break**, which a Reader may render as a space or as a newline. Two or more trailing spaces, or a trailing backslash, is a **hard break** and MUST be rendered as a line break.

```markdown
first line\
second line
```

A Writer SHOULD use the backslash. Trailing spaces do not survive an editor that trims them, and a line break that disappears on save is worse than one that was never written.

### 3.18 Tabs

A tab advances to the next multiple of four columns wherever indentation is being measured, and is never expanded inside content. A Writer SHOULD indent with spaces: the same file indented with tabs nests differently in editors that disagree about tab width.

---

## 4. Tables, task lists and further inlines

Five more forms, established by [GFM 0.29-gfm](https://github.github.com/gfm/), which is where their parsing detail lives (§2.1). An implementation MUST support all five.

### 4.1 Tables

A header row, a delimiter row, and zero or more body rows. The delimiter row sets the alignment of each column:

| Delimiter | Column |
|---|---|
| `---` | Not declared: drawn at the start, unless a style says otherwise |
| `:---` | Left |
| `:---:` | Centre |
| `---:` | Right |
| `;---;` | Justified: the text of each cell fills its width, line by line |

```markdown
| Key | Shape | Indexed |
|---|:---:|---:|
| `tags` | list | yes |
| `created` | date | yes |
```

The first four are GFM's. **The fifth is this specification's own** (§2): GFM has no justified column, and `;---;` extends its delimiter row by one cell. A delimiter cell is a `;`, one or more `-` and a `;`, with optional spaces around it and none inside, as GFM writes a colon against its dashes: `| ;---; |` is one, `; --- ;` is not. A `;` on one side only (`;---`), or mixed with a colon (`;---:`), is no delimiter cell, so the row is no delimiter row and there is no table, as GFM decides for a row holding any other character: the lines are a paragraph. A justified column shows where its cells wrap — on paper, and wherever a cell is drawn whole — and a cell of one line is drawn as if at the start.

**Outside MemorySmith the table is lost as a table.** GitHub, Obsidian and every other GFM reader read a delimiter row holding `;---;` as text, so the whole table is drawn as lines of pipes; a note exported and opened elsewhere shows it that way. Nothing else is lost: the cells are text either way, and a link in one is the same edge (§5).

The header row fixes the number of columns: a body row with fewer cells is padded, one with more is truncated. A cell holds inlines and never blocks — no lists, no fenced code, no paragraphs — and a literal pipe inside a cell is written `\|`. The table ends at the first blank line, or at the first line that is not a row.

A table is display. A wikilink written inside a cell is a link like any other (§5): a cell is a place text lives, not a boundary an Indexer stops at. The pipe is the one character to watch, because it is also what separates a wikilink from its alias: inside a cell, `[[Target|alias]]` has to be written `[[Target\|alias]]`, or the cell ends where the alias begins. Both rules carry conformance cases, because both decide an edge.

A cell holds no blocks, and an embed of a note asks for blocks (§7.3), so **an embed inside a cell is drawn as a link to its target** rather than expanded. That is the answer §7.3 already gives wherever expansion cannot happen, and it changes nothing in the graph: an embed is the same edge as a plain link (§5.7). An embed whose target is an image is an inline and fits a cell as an image does.

### 4.2 Task list items

A list item whose text begins with `[ ]` or `[x]` — case-insensitive — followed by a space is a task list item.

```markdown
- [ ] Price research
  - [X] Three quotes gathered
  - [ ] Attached to the file
```

The brackets MUST be the first thing in the item. In every other respect it is an ordinary list item, and §7.11 governs what a Reader may do when it lets somebody toggle one.

### 4.3 Strikethrough

Two tildes around the text: `~~struck~~`. One tilde strikes nothing, and neither do three or more.

GFM 0.29-gfm defines strikethrough as `~~` and nothing else. GitHub's renderer also accepts a single tilde, which is its renderer going past its own specification — and where this document and a source disagree the source governs (§2.1), so the single tilde is not part of this specification. `H~2~O` reaches the page as those exact characters.

### 4.4 Autolinks, extended

GFM recognises a link with no angle brackets around it: `www.example.org`, `http://example.org`, `https://example.org/page`, and a bare email address.

Trailing punctuation is left out of the link, so a URL at the end of a sentence does not swallow the full stop, and a closing parenthesis is included only when the parentheses balance.

Bracketed or bare, an autolink is external and never an edge (§5.2).

### 4.5 Disallowed raw HTML

GFM neutralises nine tags — `<title>`, `<textarea>`, `<style>`, `<xmp>`, `<iframe>`, `<noembed>`, `<noframes>`, `<script>`, `<plaintext>` — by escaping the opening `<`, so that they appear as text instead of taking effect.

In this specification the question does not arise, because §7.9 renders no raw HTML at all. The GFM rule is stated here for completeness and because it marks the distance: that list is a compatibility floor for a platform that does render HTML, and this specification does not need a list of exceptions to a thing it does not do.

---

## 5. Links between notes

A **link** is a reference from one note to another note of the same notebook. Links are what turn a folder of files into a graph, and they are the first of the two places an Indexer is allowed to read.

This is where §3.13 stops being about rendering. A link is one of the forms below, and what decides whether it becomes an edge is its **destination** — never its text, never the syntax it was written in, and never where in the note it appears.

The `[[…]]` form is older than any vault editor and was established for vaults by Obsidian (§2), along with the alias, anchor, embed and block forms below. What is specified here is not its syntax but its **resolution**, which is where implementations diverge.

### 5.1 Forms

| Form | Syntax | Becomes an edge |
|---|---|---|
| Wikilink | `[[Target note]]` | Yes |
| Wikilink with alias | `[[Target note\|what the reader sees]]` | Yes |
| Wikilink with anchor | `[[Target note#Section]]` | Yes |
| Embed | `![[Target note]]`, `![[Target note#Section]]` | Yes |
| Markdown link to a note | `[what the reader sees](Target%20note)` | Yes |
| Link to a dashboard | `[[dashboard:Name]]`, `[[dashboard:Name\|what the reader sees]]` | **No** — it names a dashboard, when no note answers it (§5.10) |
| External link | `[text](https://example.org/page)` | **No** |

**The wikilink is canonical.** It is what a Writer emits, what documentation teaches and what an agent generates, and its target is a literal name: nothing in it is decoded, no extension is removed and no path segment is discarded.

**The Markdown form is input tolerance.** An Indexer MUST read it and it produces an ordinary edge; a Writer MUST NOT emit it. It survives because importing is not exporting: a vault arriving from an editor configured to write Markdown-style links would otherwise arrive with no edges at all. The three tolerances of §5.2 — the path, the extension and percent-decoding — exist for it and are confined to it.

### 5.2 Resolution

An Indexer MUST resolve every form above by the following rule, and by no other:

1. If the target carries a **scheme** (`https:`, `mailto:`, any `[a-z][a-z0-9+.-]*:`) or begins with `//`, it is **external**. It refers to the world and not to the notebook: it renders as a link, it MUST NOT become an edge, and it MUST NOT be resolved against any note. Use external links freely as sources; a connection is not one of the things they make.
2. The target is split at the first **unencoded** `#`. What precedes it is the target; what follows is the **anchor**. When nothing precedes it — `[the vote](#deliberações)`, `[[#Deliberações]]` — the link leads within the note it is written in (§3.3): it is no edge and no pending link, and no step below is taken.
3. *Markdown form only:* path segments MUST be discarded and the last one kept, so `[the act](../decisions/Lei%2014.133.md)` addresses the note named `Lei 14.133`. An edge is between notes, never between folders.
4. *Markdown form only:* a trailing `.md` or `.mdx` extension MUST be removed.
5. *Markdown form only:* the result MUST be percent-decoded. An escape that is not one — the `%` of `[Half](50%)` opens nothing — MUST be left exactly as written, and MUST NOT be an error.
6. The result is normalised to **NFC** and compared, **case-exact**, against the name of every note (§5.3) **of the same notebook**. Resolution MUST NOT cross notebook boundaries.
7. **Every note whose name matches becomes an edge** (§5.4).
8. **Only if no name matched**, the same result is compared, in the same way, against every value of `aliases` (§6.4) of every note of the notebook, and every note whose alias matches becomes an edge. An alias resolves what nothing else resolved: it MUST NOT take a target a name has already matched, and it MUST NOT move an edge that exists.
9. A target that matches no name and no alias is a pending link (§5.5) — unless it is written `dashboard:` and a name, when it is a reference to a dashboard instead (§5.10).
10. The anchor MUST be preserved for display — percent-decoded in the Markdown form, literal in the wikilink — and MUST NOT take part in resolution. Two links to two sections of the same note are two links to the same note.

**An embed does not reach the note it is written in.** Inside a note, `![[target]]` is resolved by steps 6 to 9, and the note itself is then taken out of what matched: the notes left are what the embed reaches. When the note was the only match — by its name, or, when no name matched, by one of its aliases — no later step is tried: the embed reaches the attachment of that name (§5.8), else it is pending. So `![[foto.jpg]]` written in a note named `foto.jpg`, in a notebook that keeps a file `foto.jpg`, shows the file, which is what naming a note after the file it shows means; and it reaches another note named `foto.jpg`, in any folder, before the file. A link, `[[target]]`, is resolved as above, the note included: `[[Lei 14.133#Article 75]]` written in `Lei 14.133` is a link to a section of its own note.

**A target that writes a parameter reference is not resolved at all.** When what step 2 leaves as the target of a wikilink or an embed carries a reference (§7.14), it names a note only once the model it was written in is filled in: steps 3 to 10 do not apply, it MUST NOT become an edge and it MUST NOT be reported as pending. A reference in the anchor or the alias resolves as any other anchor or alias does, by not taking part.

**The order of step 7 before step 8 is normative**, and it is the whole of what keeps the frontmatter out of the graph: a name always wins, an alias only fills the empty. §6.4 states the consequence an author sees.

**The order of steps 2 to 5 is normative, not incidental.** Decoding earlier would undo the escaping it exists for: `C%23%20basics` would become `C# basics` and then split at a `#` the author encoded precisely so it would not be read as a delimiter, and `and%2For` would become `and/or` and lose its first half to the path rule. Delimiters first, decode after, compare last.

### 5.3 The name of a note

**A note is named by `name:` in its frontmatter (§6.4), and by nothing else.** When its value is a single text value — a scalar, on one line, with one layer of quotes stripped (§6.2) — it is the name of the note, and it is what a link resolves against. **Its length is not capped**: the 40-character ceiling of §6.3 decides when a value stops being a category, and a name is not one (§6.5). A note named `Plano de continuidade de negócios e recuperação de desastres` is named that.

**A heading is only content.** `#`, `##` and the rest structure the text, render, are searchable and are what an anchor points at (§3.3), and none of them names the note — not the first one, not a level-1 one, not one that happens to say what the note is about. A note is not named by its first line or by a file name either: an implementation that holds a file name MUST NOT derive a name from it, and a specification that relied on one would be about a storage model rather than about notebooks (§1.2).

The name is stated rather than derived because a name that moves when the text moves is not a name. Were a heading to name a note, editing the opening line of a text would rename the note in silence and move every edge that pointed at it, and a note opening with a section heading would answer to a name nobody chose as a name. The frontmatter is the one place a note says what it is called, on purpose and apart from what it says.

**A note without a name has none, and nothing falls through.** A `name:` that is absent, empty or of any other shape (§6.5) leaves the note unnamed: it exists, it renders, it links outward and it is searchable, and no link can name it. A Reader and an Indexer MUST report it the way a pending link is reported (§5.5), and a Writer that means a note to be linked MUST state its name.

The value is **trimmed** of leading and trailing whitespace, and nothing in it is parsed: `name: "**Lei** 14.133"` is named `**Lei** 14.133`, asterisks included. Comparison is **case-exact**, after normalising both sides to **NFC**, and nothing else is folded. `[[Lei]]` finds `Lei` and does not find `lei`; a link whose case does not match is a pending link (§5.5) like any other miss. Normalising is not a fold: `Ação` exists as two byte sequences — one codepoint for `ç`, or `c` followed by a combining cedilla — that render identically and are typed by different editors, and NFC is what keeps them one note instead of two.

**Four characters have no place in a name:** `#`, `[`, `]` and `|`, the delimiters of the form that addresses it. This document cannot forbid bytes in a file, so it states a consequence rather than a prohibition: **a note whose name carries one of them has no name.** It exists, it renders, it links outward and it is searchable, and no link can name it. A Writer MUST NOT produce such a name; a Reader and an Indexer MUST report it the way a pending link is reported (§5.5).

**A name nobody can read is no name either**, by the same consequence. One that holds **no character a person sees** once white space and invisible format characters are set aside — a zero-width space (U+200B) alone — would be listed as an empty line and reached by a link nobody can type. One that carries a **control character** (U+0000 to U+001F, U+007F to U+009F) is not text. One that carries a **control of the direction of text** (U+202A to U+202E, U+2066 to U+2069) draws what follows it reversed, so that one name passes for another in a listing. A note whose name is one of these has no name, and it is reported as above. An invisible character between visible ones is not refused by this: the joiner of an emoji (U+200D) belongs to the character it draws, and `família` followed by a man and a woman joined by it is a name.

A `/` is **not** one of them. A slash is an ordinary character in a name — `Reunião 03/09/2026` and `and/or` are ordinary notes — because folders play no part in identity: a link addresses a name and nothing else, `./` and `../` mean nothing in either form, and a path the Markdown form arrives with is discarded rather than read (§5.2).

### 5.4 One edge per target, and every note that matches

Several links to the same target in one note are **one** edge. An embed and a plain link to the same target are also one edge: the graph does not distinguish transclusion from reference, not even by counting.

Two notes may carry the same name, in one folder or in two. That is a property of the content, and constraining the content is not this document's business; what is its business is saying what happens then. **Every note whose name matches becomes an edge** — not the first one, because there is no order to appeal to. `created` is what the author says and not what the file did (§6.6), folder order would put folders back into identity, and storage order diverges between implementations. Two edges is also what an interface needs to offer a choice, and what a backlink can honestly show on both notes, since which one was meant is not knowable from the link.

The rule is the same one step down: a target that no name matched and that two notes carry as an alias (§5.2, step 8) becomes two edges, for the same reasons and with the same answer — the interface offers the choice, the document does not invent an order.

### 5.5 A target that does not exist

A link whose target matches no name and no alias is **not an error and MUST NOT be discarded**. It is a *pending link*: it is kept, it is reported as pending, and it resolves on its own if a note carrying that name, or that alias, is later written. Discarding it would make the graph lie precisely while a notebook is being written, which is when it is consulted most.

A wikilink whose target writes a parameter reference is not a pending link: it is not resolved, so it is not a miss (§5.2, §7.14).

### 5.6 Code

A link inside a code span or a fenced code block is an example, not a reference. An Indexer MUST NOT extract it.

A `table` block is a fenced code block, and this holds inside it too: a `[[link]]` written in one is no edge. What an Indexer reads there is the table its `table` key names, and nothing else (§5.9). A `table` block written inside another code block — as this document writes one, inside a fence of four backticks — is an example, and names nothing.

What is code is decided by the rules of §3.7 and §3.11 and by nothing looser: a fence of backticks or of tildes, closed only by its own character at its own length or longer, and a code span closed by a run of exactly its own length. An Indexer that pairs runs of backticks wherever they fall reads a code span showing ` ``` ` as the opening of a block, and from there every block after it out of phase — extracting the links inside them and dropping the links written between them.

### 5.7 Embeds

`![[target]]` is the embed form. For an Indexer it is identical to `[[target]]` in every respect. For a Reader, see §7.3.

### 5.8 Attachments

An **attachment** is a file of the notebook that is not a note: an image, a PDF, anything with bytes and no prose this document reads. It is not a note, so a reference to one is not a link in the sense this section opens with — it is here because it is resolved here, and because an attachment and a note are the only two things a `![[…]]` can name.

**An attachment is addressed by its name**, which is whatever it was called: `diagram.png`, `diagram`, `diagram.final`. **An extension is not required and decides nothing** — it is part of the name when it is written, like any other characters, and an implementation MUST NOT read one to decide what a target is. What a target is is decided by what the notebook **holds**: a note of that name, else an attachment of that name, else nothing (§5.2) — and for an embed, a note other than the one it is written in.

The comparison is the one §5.3 states for the name of a note — normalised to NFC, case-exact, folded in no other way — and the tolerances of §5.2 apply the same way they do to a note: `![alt](../assets/diagram%20final.png)` addresses the attachment named `diagram final.png`, because a path plays no part in identity here either.

**An image whose destination names no host is a reference to a kept file.** It is the form a vault exported from a desktop editor writes, `![](../assets/x.png)` or `![](attachments/x.png)`, and it is read by these rules:

1. **What it is.** A destination with no scheme (§5.2, step 1) that does not begin with `//` names a kept file. `https:`, `http:` and `data:` destinations do not: they are the remote image of §3.14 and §7.10, or an address a Reader refuses.
2. **Its name** is the last segment of the path, after any `?query` and `#fragment` are dropped, percent-decoded as step 5 of §5.2 says — an escape that is not one is left as written — and normalised to NFC. `/` and `\` both separate segments. `../assets/curva-2026.png`, `/curva-2026.png`, `assets\curva-2026.png` and `curva-2026.png` all name `curva-2026.png`; `<assets/diagram final.png>` and `assets/diagram%20final.png` name `diagram final.png`. No extension is removed: an attachment's extension is part of its name.
3. **It is compared** as §5.3 says, NFC and case-exact: `Curva-2026.png` does not reach `curva-2026.png`.
4. **It reaches kept files only.** A note of that name is not drawn by `![…](…)`, which is not a transclusion, so the reference is pending.
5. **Its description** is the text before the pipe, and the pipe carries the dimensions of §3.14. An empty description takes the kept file's own description, as `![[file]]` does, so the image never has an empty alt text. A title after the destination, `![Curva](curva-2026.png "Safra 2026")`, is the image's title and never changes the target.
6. **A kept file that is not an image** is drawn as `![[file]]` draws it — a player, or a card to open or download — with the description as its text.
7. **A name the notebook keeps nothing under is pending.** The description is drawn as text marked pending, never as a broken image, and nothing is requested from a path under the page; it is reported as an embed no file answers is (§7.13, `embed-pending`).
8. **It is never an edge**, as no attachment reference is.

**What the attachment is, and how it is shown, is its own property and not its name.** An implementation that stores attachments knows the media type of each one, and that is what decides whether it is drawn and how. A name ending in `.png` over a document is a name ending in `.png`.

A note and an attachment are both addressed by a name, and the two are keys of the same shape for the same reason: an address that survives the file being moved, and that two implementations cannot read differently.

**Only an embed — `![[…]]` — or an image whose destination names no host — `![…](…)` — names an attachment. A link, `[[…]]` or `[…](…)`, never does.** A `[[target]]` is resolved by §5.2 and by nothing else — the names of the notes, then their aliases, then nothing — and an attachment appears in none of its steps: a link whose target only a file carries is a **pending link**, reported as §5.5 asks, and it is not an error. The two forms differ here and nowhere else: what they produce for the graph is the same, which is nothing.

**An attachment reference is never an edge.** The graph is between notes (§5.1). An embed of an attachment renders, it is deduplicated like anything else, and it appears in no graph and generates no backlink. A name that matches nothing in the notebook is reported the way a pending link is (§5.5), and MUST NOT be an error.

**`![[target|value]]` is read by what the target is.** When the target is a note, the pipe is the alias of §5.1. When it is an attachment, the pipe carries the dimensions of §3.14, a width as a percentage included. When the target resolves to neither — the common case while a notebook is being written — **the pipe is an alias**, because a reference to a note that does not exist yet is what §5.5 exists to keep visible, and reading it as a dimension would discard the text an author wrote.

Whichever it is, **the pipe never changes the target**: `[[Lei 14.133|100]]` and `![[engelbart.jpg|100]]` address `Lei 14.133` and `engelbart.jpg`, and what follows the pipe is display in both.

### 5.9 Tables

A **table** is data a notebook keeps beside its notes: rows under named columns, each column of one kind — `text`, `number`, `date`, `boolean` or `list` — and named by one word, which holds no whitespace and none of `,` `:` `"` `(` `)`, the characters a `table` block and a query separate with. It is neither a note nor an attachment, and how it is stored, typed or written is not this document's business (§1.2). What this document specifies is how a note names one, which is the `table` block of §7.15, and what an Indexer does with the name.

**A `table` block references the table its `table` key names.** The reference is the value of that key, trimmed and normalised to NFC, and nothing else in the block takes part: not its columns, not its filter, and not the rows the table holds. An Indexer MUST extract it, and MUST NOT extract one from a block whose `table` key is missing, empty or written more than once. A block that makes another mistake — an unknown key, a filter that is an error — still references its table: the mistake is the block's, and the reference is what lets the table say which notes show it.

**A table is named in a namespace of its own.** The name is compared, after NFC and with case folded, against the names of the notebook's tables and against nothing else: a note or an attachment of that name is not reached, and no wikilink, embed or image reaches a table. Case is folded here and not for a note (§5.3) because a notebook gives its tables names that stay distinct when folded, so `Expenses` and `expenses` can only name one table.

**One reference per table.** Several blocks naming one table in a note are one reference, as several links to one note are one edge (§5.4).

**A reference is never an edge.** The graph is between notes (§5.1): a table appears in no graph and is no backlink of a note. What an implementation that keeps tables MAY show, from the table's side, is the notes that reference it.

**A name no table carries is a pending reference.** It is kept, it is reported as a pending link is (§5.5, §7.13 `table-pending`), it is never an error, and it resolves on its own the day the notebook keeps a table of that name. Renaming a table rewrites no note that names it, as renaming a note rewrites no link.

### 5.10 Dashboards

A **dashboard** is a page a notebook keeps beside its notes: indicators, charts and boards drawn over its tables and its notes. It is neither a note, nor an attachment, nor a table, and how it is stored or drawn is not this document's business (§1.2). What this document specifies is how a note links to one.

**A wikilink whose target begins with `dashboard:` names the dashboard whose name follows**, once no note answers it. `[[dashboard:Painel da Adega]]` is resolved by §5.2, as every wikilink is, against the names and then the aliases of the notes: a note named or aliased `dashboard:Painel da Adega` is reached, and the link is an edge to it as before. Only when no note answers does the target name a dashboard, whose name is what follows the prefix, trimmed and normalised to NFC. The prefix is written in lower case and in English in every notebook, as the keys of a `table` block are (§7.15); `[[Dashboard:X]]` is an ordinary link. A target with nothing after the prefix names no dashboard.

That order keeps every note reachable: a name a note already carries is never taken from it, and the form needs no character a name cannot hold. It is the order §5.2 gives an alias, one step further: a name first, an alias next, and a dashboard only for a target neither answered.

**A dashboard is named in a namespace of its own**, as a table is (§5.9): the name is compared, after NFC and with case folded, against the names of the notebook's dashboards and against nothing else. No note, alias, attachment or table is reached by it, and no other form reaches a dashboard.

**Display.** A Reader draws the link as a navigation to the dashboard, showing the alias when one is present and the dashboard's name — the target without its prefix — otherwise. An anchor takes no part, as in any link (§5.2, step 10). An embed, `![[dashboard:Name]]`, expands nothing: it is drawn as a link to the dashboard, as an embed is wherever it cannot expand (§7.3).

**A reference is never an edge.** The graph is between notes (§5.1): a dashboard appears in no graph and is no backlink of a note. What an implementation that keeps dashboards MAY show, from the dashboard's side, is the notes that link to it.

**A name no dashboard carries is a pending reference.** It is kept, it is drawn as a pending link is (§7.4), it is reported as `dashboard-pending` (§7.13), it is never an error, and it resolves on its own the day the notebook keeps a dashboard of that name.

---

## 6. Frontmatter

Frontmatter is a block at the top of the file delimited by `---`, written in a YAML subset. The form is Jekyll's, adopted since by every vault editor. It is part of neither CommonMark nor GFM; this specification specifies it because it is the **only** place a notebook declares attributes about a note, and the second and last place an Indexer is allowed to read.

### 6.1 The block

The block MUST begin on the first line of the document with `---` and end at the next line consisting of `---`. Everything between the delimiters is frontmatter; everything after them is the body. A note whose first line is anything else has no frontmatter, a `:::{style}` fence included: the `---` after that fence opens the options of the block (§7.16), whose `name:` or `tags:` set nothing, so a style block goes after the frontmatter, never above it.

The frontmatter MUST NOT take part in the searchable text of the body. Keeping it there would make every note match its own metadata.

### 6.2 What an Indexer reads

An Indexer MUST support this subset of YAML and no more:

```yaml
---
key: value
list: [one, two]
block:
  - one
  - two
---
```

Scalars, inline lists and dash lists. One layer of matching quotes around a value is stripped. **The subset has no comments**: a `#` is a character of the value it is written in, wherever it stands, so `name: Incident #4711 · Region loss` has the value `Incident #4711 · Region loss` — which carries a `#`, and so names nothing (§5.3). Nesting, anchors, multi-line scalars and typed tags are **not** part of this specification: an implementation MAY store them, and MUST NOT derive anything from them.

### 6.3 The shape of the value decides indexing

**No attribute name is special**, save the ones §6.4 reserves — and of those, only `name` is read differently rather than merely named: it is the identity of the note (§5.3) and produces no attribute at all (§6.5). Everything else an Indexer meets, `title` included, it MUST classify by the shape of its value, holding no list of known keys:

| Shape | Kind | Indexed |
|---|---|---|
| `2026-09-03`, or an ISO 8601 date-time whose first 10 characters are a date | `date` | Yes, canonicalised to `YYYY-MM-DD` |
| `true`, `false`, `yes`, `no`, case-insensitive | `boolean` | Yes, canonicalised to `true` / `false` |
| A single value of at most 40 characters | `enum` | Yes |
| A list whose every value is at most 40 characters | `list` | Yes, each value on its own |
| A list written with one single item | `list` | Yes. The kind comes from the **form that was written**, never from how many items it happens to hold: an attribute MUST NOT change kind on the day a second value is added to it |
| Anything longer than 40 characters | — | **No.** Above that a value is prose, not a category |
| A value that writes a parameter reference, or a list one of whose values does (§7.14) | — | **No.** It is a value nobody has given yet |
| An empty value | — | No |

That is what lets the vocabulary belong to the notebook: a notebook that starts writing `norma: federal` gets `norma:federal` as a filter the same day, with no configuration anywhere.

The 40-character ceiling is where an attribute stops being a category. A summary written into the frontmatter is read and discarded, and it belongs in the body, where it is searchable, rather than in an attribute that would become a category of one.

An implementation SHOULD additionally stop indexing an attribute whose distinct values grow past a cardinality ceiling of its choosing, and MUST document the ceiling if it does. An attribute whose value is unique per note is prose that happens to be short, and it gives itself away through use rather than through a name.

### 6.4 The reserved vocabulary

The specification reserves **three** attribute names. They are always written in en-US; an implementation MAY translate the *label* it shows and MUST NOT translate the bytes in the file. Every other attribute keeps the name whoever wrote the note gave it, in whatever language they wrote it. That is the whole of the internationalisation contract of this document: a notebook in pt-BR writes `name: Recuperação de desastre` under an interface that shows "Nome", and the structural attributes of a notebook are the same three keys in every language.

| Key | Shape | Effect |
|---|---|---|
| `name` | a single text value, of any length | The name of the note, which is what §5 resolves against and the only thing that names it. A value of any other shape means the note has no name, never an error (§5.3, §6.5) |
| `aliases` | list of short values | Alternative spellings of this note. They MUST join the search index as spellings of the note, and they resolve **only** a target that no name matched (§5.2, step 8) |
| `tags` | list of short values | Subjects of this note, filterable and countable like any other list attribute |

**A name is reserved when an implementation decides something with it, or when every notebook needs the same one.** `name` decides identity and `aliases` decides what a link finds when no name did. `tags` gains no behaviour from being reserved: it is indexed exactly as it would be under any other name — the shape of the value decides the kind (§6.3), each value is filterable on its own, and the 40-character ceiling applies unchanged. What its reservation gives is the **name**, and the name is the one thing a notebook cannot invent for itself without leaving every other notebook behind: unreserved, one notebook writes `etiquetas:`, another writes `tags:`, and no interface can offer one column over both. `etiquetas:` stays legal and stays indexed — it is an ordinary attribute, which is what every attribute this section does not name is. **A reserved key is a guarantee, not a prohibition.**

**Who wrote a note, and when, is not reserved.** `author`, `co-author`, `created`, `updated`, or whatever a notebook calls them, are ordinary attributes, classified by §6.3 like any other: a short value is an `enum`, a written list is a `list`, an ISO 8601 date is a `date`. Whether a notebook writes them, and with what value, is for its own conventions to say. An implementation that records who actually edited what, and when, holds a history, and that history answers both questions for the file better than any key a note carries (§6.6).

**An alias fills the empty, and never moves what is there.** The boundary is worth stating in one line, because everything the frontmatter is allowed to do to the graph is on one side of it: **the frontmatter may say what a note is called; what it may not do is redirect a link that has already found a note.** Identity is not behaviour.

That line is what makes an alias safe here, and the objection it answers is the one this section used to raise against resolving them at all. An alias that could capture any target would be the one thing capable of moving an edge **invisibly**: editing a third note, which is neither end of the link, would take a link away from the note it had landed on, and no one reading either end could explain it. An alias that resolves only what nothing else resolved cannot do that. What it can do is create an edge where a pending link was — which is the one place a reader is already looking, since a pending link is reported (§5.5) — and lose it again the day a note is written under that name. **A name always wins**: the note that carries the name takes the link, the edge that existed by alias stops existing, and both ends of that change are legible, because a name is the `name:` at the top of a file.

A reserved key whose value does not have the expected shape **MUST NOT be an error**. It degrades to an ordinary attribute and is classified by §6.3 like any other. This specification never validates content. `name` is the one exception, and it is an exception in the other direction: a value of the wrong shape leaves the note with no name (§6.5), and it is never an attribute at all.

### 6.5 `name` names the note, and never fails

`name:` is the name of the note (§5.3): when its value is a single text value, it is what every link resolves against. It is the only attribute of the frontmatter that decides anything outside §6, and it decides identity rather than behaviour — which is the boundary §6.4 draws and the reason resolution can be handed to it at all.

**A `name:` of any other shape leaves the note unnamed, and is never an error.** A list, a nested block, an empty value: each of them means the frontmatter stated no name. An implementation MUST NOT reject the note, MUST NOT report the note as malformed, MUST NOT invent a name out of the value it did not use, and MUST NOT look for one anywhere else — not in a heading, not in a first line, not in a file name. This specification never validates content (§6.4), and a note whose frontmatter is odd is a note that still has to open. **Length is not one of those shapes.** The 40-character ceiling of §6.3 is where a value stops being a category, and `name` is never a category: a long name is a name, and truncating one would change what a note is called.

**`name` never becomes an attribute.** It is not indexed as one, it is not filterable, it produces no facet, and this holds whatever its shape. A name is what a note *is*, not a category it belongs to; it is unique per note in practice, so the cardinality ceiling of §6.3 would have stopped indexing it in any case, and a facet that appears only when the value happens to be the wrong shape is the kind of surprise §6.3 exists to prevent. An attribute that groups notes by what they are called is `aliases` or `tags`.

**`title` is an ordinary attribute.** A notebook may write `title:` for whatever it means by it — the formal title of a norm, the title of a cited work — and an Indexer classifies it by §6.3 like any other key it holds no list of: a short value is an `enum`, a long one is prose. It names nothing, and a link that means a note carrying it resolves against that note's `name:`.

### 6.6 Dates are the author's statement, not the file's history

A date the author writes in the frontmatter — `created:`, `updated:`, `revisado_em:` — is what the **author** says about the content. An implementation that also knows the real history of the file — a revision log, an audit trail, a version control system — MUST treat that history as authoritative for the file, and MUST NOT present a frontmatter date in its place. The two answer different questions, and showing one as the other produces a product that disagrees with itself in front of the reader.

### 6.7 Date granularity in a query

This and §6.8 are the rules of the query language (§6.9) for a date. Dates are canonicalised to `YYYY-MM-DD`, which is ordered lexicographically. A query over a `date` attribute MUST match by **prefix**:

```
created:2026            the whole year
created:2026-09         the whole month
created:2026-09-03      the day
```

Prefix, not substring: `created:09` MUST NOT match `2026-09-03`.

### 6.8 Date intervals in a query

A point is not enough for the ordinary question of curation: what came in during the first
quarter, what has not been revised since March, what was written before a decision. A query
over a `date` attribute MUST support an interval, in two forms with **one** meaning:

```
created:>=2026-01-01 created:<2026-04-01     comparison, the primitive
created:2026-01-01..2026-03-31               range, sugar for two comparisons
```

The comparison operators are `>=`, `>`, `<=` and `<`. The range `a..b` MUST be equivalent to
`>=a` and `<=b`: **both ends inclusive**, which is what `..` means everywhere a person has
met it before. An exclusive end is written with a comparison, which is what comparisons are
for. Defining the range as sugar is deliberate: there is one semantics to implement, one to
test and one to explain.

An operand keeps the prefix granularity of §6.7. `created:>=2026-02` is the first instant
matching `2026-02` and `created:<=2026-02` is the last, so a month is a legal end of an
interval and not only a point. That falls out of lexicographic comparison over canonicalised
ISO 8601 rather than being a rule of its own, which is why ISO 8601 was chosen.

Two things MUST be errors rather than empty results, because an empty result reads as "there
is nothing" and both of these mean "you asked something that has no answer":

- a comparison or a range over an attribute that is not of kind `date`;
- a range whose ends are inverted.

Relative and named dates (`last-7-days` and friends) are **not** part of this specification.

### 6.9 The query language

A query is how a person asks a notebook for something — the notes a search returns, the rows a table block shows (§7.15) — and it is one language in both places, so a filter learnt in one works in the other. The form is the query language of MemorySmith's search (§2), and §6.7 and §6.8 are its rules for a date.

```
lei 14133                       every term must match
"lei 14.133"                    a phrase, matched as one string
-rascunho                       a leading dash negates
contrato OR convênio            either side
(contrato OR convênio) 2026     parentheses group
status:pending                  a field: one attribute, or one column
amount:>=100 date:2026-01..2026-03    intervals
```

**Terms.** A query is a sequence of terms separated by whitespace, and **every term must match**. `OR`, in capitals and as a word of its own, joins two sides either of which may; it binds more loosely than the implicit *and*, so `a b OR c` is `(a b) OR c`. Parentheses group. A `-` that starts a term — at the beginning of the query, or after whitespace or `(` — negates it, which is how `-rascunho` excludes and `lei-14133` stays one word.

**Words and phrases.** A word runs to whitespace, a parenthesis or a `"`. A `"` opens a phrase that runs to the next `"`, spaces included, and matches as one string; `field:"two words"` gives a field a phrase as its value.

**Fields.** A word with a `:` that is neither its first nor its last character is `field:value`, and it matches in that field only; any other word is text, its colon included, so `:` and `nota:` are text. What a field names is decided by what is queried. Over notes it is an attribute (§6.3), and an implementation MAY read some names as fields of its own — the name of the note, its body, its headings — and MUST document which. Over a table it is a column, and nothing else (§7.15). A term with no field matches the searchable text: over notes, what the implementation searches, which includes the body, the name and its aliases (§6.4); over a table, every column of kind `text` or `list`.

**Matching.** Text is compared after folding case and stripping combining marks, so `vigencia` finds `Vigência`, and a field's name is folded the same way. What a value matches depends on the kind of what it is matched against, and on nothing else:

| Kind | `field:value` matches | An interval |
|---|---|---|
| text, an `enum` attribute, each value of a list | a value that contains it | is an error |
| boolean | a value that contains it, the value being `true` or `false` (§6.3) | is an error |
| date | a value it is a prefix of (§6.7) | compares (§6.8) |
| number | a value equal to it, as numbers | compares, as numbers |

A number is written in digits, with an optional `-` before them and an optional `.` and more digits after them: `100`, `-3`, `12.50`. It is compared as a number, so `amount:>9` finds `10` and `amount:12.5` finds `12.50`. An interval — `>=`, `>`, `<=`, `<`, and the range `a..b` with both ends included — is §6.8's, over a date and over a number alike. Notes hold no attribute of kind number (§6.3), so over notes an interval stays a question about dates.

A row or a note with no value in a field matches no term in that field, and so matches its negation.

**What is an error.** A query that cannot be answered is an error, never an empty result, for §6.8's reason: an empty result says there is nothing, and an error says the question has no answer. The query alone decides the first four:

- a phrase never closed, a phrase with nothing in it, a group never closed, a `)` with no group to close;
- an operator with no term — `OR` at an end or beside another `OR`, a `-` with nothing after it, `()`;
- a comparison with no operand, a range with an end missing;
- a query longer than 500 characters.

What is queried decides the rest, since what a value means is the kind of its field: an interval over a field that is neither a date nor a number, as §6.8 says of an attribute; a range whose ends are inverted, compared as that kind compares them, so `9..10` is a range of numbers and an inverted one of dates; and a field of kind number given a value that is not a number. A table adds one more: a field that names no column of it (§7.15).

A query of nothing but whitespace asks nothing. A search refuses it; a table block reads it as no filter.

---

## 7. The reading surface

A **Reader** renders a note for a person. Everything in this section is display: none of it produces an edge, an attribute or an index entry, and none of it changes the bytes of the note.

Every form here is built out of the blocks and inlines of §3 and §4, and stays legible as ordinary Markdown in an editor that does not know the convention: a callout is a block quote, a diagram, a table block, a contents block and a properties block are fenced blocks, an embed is an image whose target happens to be a note, and a style block is its content between two lines of colons. That is deliberate. A note is a plain file first, and a specification that made its files unreadable elsewhere would have taken more than it gave.

Callouts, marked text, comments, block identifiers, footnotes and a block that draws what a query returns were established by Obsidian, math and diagrams by the wider convention both it and GitHub follow, the directive a style block is written as by MyST, the contents a note declares by Docutils, the caption of a table by Pandoc and that of a code block by pandoc-crossref (§2). None of them is invented here but the captions of a figure and of an equation, which carry Pandoc's `Table:` form over to kinds no source captions that way, and §2 says so; what is specified is the effect each one has. §7.9 is the one place the specification narrows a source rather than following it, and it says why.

### 7.1 Callouts

```markdown
> [!warning] What can go wrong
> The body of the notice.
```

A blockquote whose first line begins with `[!type]` is a **callout**. The type is the word between `[!` and `]`, case-insensitive; the rest of that line, if any, is its title. The word is one of any script: a letter, followed by letters, combining marks, digits, `_` or `-`, so `[!atenção]` and `[!注意]` are types as `[!warning]` is, and two spellings of a type are the same type once both are normalised to NFC and case-folded. A Reader MUST render it as a callout rather than as a quotation with a marker in front of it, and MUST NOT render the marker as text.

An optional `+` or `-` immediately after `]` marks the callout as foldable, expanded or collapsed respectively. A Reader MAY honour it.

This form has two lineages that arrived at the same characters: GitHub's alerts, which admit five fixed types, and Obsidian's callouts, which admit any word and a title. This specification follows the second, which is the more general — so a note written for either renders here.

The type vocabulary is open. The five types of GitHub alerts — `note`, `tip`, `important`, `warning`, `caution` — MUST be recognised; a Reader SHOULD render an unknown type as a generic callout rather than as plain text.

**The five are five kinds, and none is an alias of another.** A Reader SHOULD draw each of them so that a reader tells it from the other four — by its colour and its icon, as GitHub draws them — since an author who writes `[!important]` rather than `[!tip]`, or `[!caution]` rather than `[!warning]`, chose it. Obsidian draws `important` as a `tip` and `caution` as a `warning`; here the GitHub lineage decides, because a note written for GitHub tells them apart. The other words Obsidian gives a type — `hint` for a `tip`, `attention` for a `warning`, and the like — a Reader MAY draw as the type they stand for.

A `[!type]` inside a code fence is not a callout. A conforming Reader therefore has to recognise callouts on the parsed document, not on the raw string.

### 7.2 Diagrams

A fenced code block whose info string is `mermaid` is a diagram. A Reader SHOULD render it. A Reader that cannot MUST fall back to showing the source as a code block, never to hiding it.

A diagram **is** a fenced code block, so §5.6 applies to everything inside it: nothing in a diagram produces an edge, whatever it looks like. A Reader MAY draw a node as a link to a note — the diagram languages have their own way of asking for that — and such a link is navigation and never an edge. It appears in no graph and generates no backlink. An author who wants the connection in the graph writes the wikilink in the body as well.

**A diagram is a figure** (§7.17): it is numbered among the note's figures, in order with its images, and a `Figure:` paragraph after it captions it. It stays one where a Reader falls back to its source.

The diagram language itself is not restated here. `mermaid` is an info string this specification attaches a rendering rule to, not a grammar it specifies; its own documentation governs, the way §2.1 hands parsing detail back to a source.

### 7.3 Transclusion

`![[target]]` and `![[target#section]]` are embeds. A Reader SHOULD render the content of the target in place: the whole note for the plain form, the named section for the anchored form.

**An embedded passage's headings take their level from where the embed sits.** Its first heading is drawn one level below the heading the embed sits under, and level 2 when no heading precedes the embed, since the note's name is its title; each heading after it keeps its distance from the first, and none goes past level 6. A section embedded under a level-2 heading therefore opens at level 3, whatever level it has in its own note, and several sections embedded in a row read as parts of the note they are in, not as titles of their own. The bytes of neither note change: what moves is the level drawn.

Expansion MUST be limited to **one level**: an embed found inside embedded content is rendered as a link to its target. Without that limit, two notes that embed each other hang the page.

A Reader SHOULD impose a ceiling on how many embeds one page expands, and MUST render the ones past the ceiling as links rather than dropping them.

A **table cell** is the third place expansion cannot happen: a cell holds inlines and never blocks (§4.1), so an embed of a note in a cell is drawn as a link too. The rule everywhere is the same — where an embed cannot expand it becomes a link, and it is never dropped.

An embed whose target writes a parameter reference names nothing yet, and expands nothing: it is drawn as the parameter it holds (§7.14).

An embed MUST NOT be expanded anywhere but on the reading surface. What an interface renders is display; what a tool returns is the note. A reader of the raw note gets the `![[...]]` that was written.

### 7.4 Wikilinks

A Reader MUST render a wikilink as a navigation to the resolved note, using the alias as the visible text when one is present. A wikilink that names a dashboard (§5.10) is a navigation to the dashboard, showing the alias or the dashboard's name, and a pending one is drawn as a pending link is. A wikilink whose target does not exist yet MUST be visibly distinguished from a resolved one, and MUST NOT be rendered as a broken link or hidden. A wikilink whose target writes a parameter reference is neither: it MUST be drawn as the parameter it holds, and not as a navigation (§7.14).

### 7.5 Marked text

`==highlight==` marks a run of text. A Reader SHOULD render it as marked and MUST NOT render
the `==` as characters. It carries no meaning beyond emphasis: no edge, no attribute, no
index entry.

### 7.6 Comments

`%%comment%%` is text the author does not want read on the page. A Reader MUST NOT render it,
inline or as a block.

**The bytes are untouched, and the asymmetry is the decision.** The comment stays in the
file: a tool that returns the note returns it, an export writes it, and a search MAY find
it. So an agent reading the note sees what a person reading the page does not. That is
deliberate — text the author does not want *on the page* is still text the author wrote, and
deleting bytes to make a page tidier is not something this specification asks of anyone — but it
MUST be declared to whoever writes one, or it is a surprise instead of a feature.

### 7.7 Block identifiers

```markdown
The rule is stated once, here. ^article-75

![[Lei 14.133#^article-75]]
```

A `^identifier` at the **end of a block** names that block. The identifier is `[A-Za-z0-9-]+`
and is unique within the note. A Reader MUST NOT render it as text.

`![[target#^identifier]]` embeds the named block rather than the whole note or a section.
Resolution of the *note* is unchanged (§5.2), and the edge it produces is **exactly the edge
`[[target]]` produces** (§5.7): the graph does not tell an embed from a reference apart, and
it does not tell a block embed from either.

A `^identifier` that names nothing, or an embed of an identifier that does not exist, MUST be
reported the way a pending link is (§5.5) and MUST NOT be an error.

### 7.8 Math

`$inline$` and `$$block$$` are mathematics. A Reader SHOULD render them, and one that cannot
MUST show the source rather than hide it.

A **display equation** is the block form: a line holding `$$`, the formula, and a line holding
`$$` that closes it. It is numbered among the note's equations, and an `Equation:` paragraph
after it captions it (§7.17). `$$x$$` written within a line is inline mathematics, alone in its
paragraph or not, and never an equation.

A `$` that is not opening or closing a formula MUST NOT become one. A Reader MUST NOT treat
`$` as an **opening** delimiter when it is followed by whitespace, nor when it is
immediately preceded by an alphanumeric character; and MUST NOT treat it as a **closing**
delimiter when it is preceded by whitespace, nor when it is immediately followed by a
digit.

Each rule has an outside edge and an inside one, and the inside edge is what keeps a price
whole. `R$ 100` is safe on the outside edge alone. `R$100 e o frete R$200` is not: neither
`$` there sits next to a space, so without the inside edge the sentence loses its middle to
a formula. A `$` written for any other purpose SHOULD go in a code span, which §3.7 makes
opaque to everything — and for `$HOME` and `$PATH` in one sentence that is the only thing
that protects them, because both delimiters look legal by every local rule.

### 7.9 Raw HTML

A Reader MUST NOT render raw HTML found in a note. It is stored and returned as written, and
displayed as text.

This is a **security boundary and not a rendering preference**, which is why it is stated
rather than left to each implementation. A notebook is written by several people and by agents,
and a reading surface that renders arbitrary HTML out of it is a script injection whose
trigger is written by whoever wrote the note. CommonMark admits raw HTML; this specification does
not, and an implementation MUST NOT claim conformance while rendering it.

### 7.10 Remote resources

§7.9 says what a Reader MUST NOT execute. This says what it may fetch.

An image whose destination names a host is a **request to that host**, made when the note is
opened, by whoever opens it. The trigger was written by whoever wrote the note — the same
sentence §7.9 uses — and what travels with the request is the reader's address, their
user-agent and the moment they read it.

A Reader MUST state whether opening a note causes a request to a host named inside it. Three
answers conform: it never does; it does only on the reader's action; or it does, and the
implementation says so where a reader can find it. **What does not conform is leaving it
unstated**, because a person cannot decline what nobody told them about.

*How* is not this specification's business — proxying, caching and content policy belong to the
implementation (§1.2). The rule is the observable effect and the disclosure, in the shape
§6.3 already uses for the cardinality ceiling: the specification does not choose the number, it
requires that the choice be documented.

A Reader that does not load a remote image still owes the person something to read, and
§3.14 already says what it is: the alt text is the description and MUST NOT be dropped.

The image of §3.14 is the only notation here that fetches. A diagram (§7.2) and
mathematics (§7.8) render locally, and a link — bracketed, bare or autolinked — is a
navigation the person initiates rather than a request the page makes.

### 7.11 Task lists

GFM task list items MAY be interactive. A Reader that lets a person toggle one MUST write back exactly the one character that changed, and MUST NOT rewrite, reformat or re-serialise the rest of the note.

### 7.12 Footnotes

```markdown
The phases ran in parallel, varying only in intensity[^rup].

[^rup]: Wikipedia. *Rational Unified Process*. <https://en.wikipedia.org/wiki/Rational_unified_process>
```

`[^label]` in the text is a **footnote reference**, and a line beginning `[^label]:` is its
**definition**. The label is any run of characters without whitespace or a closing bracket,
matched case-insensitively. A definition runs to the next blank line, and lines indented under
it continue it. A reference with no definition is text, brackets and all.

A Reader MUST render each reference as a link to its definition and each definition as a note
at the **end of the note**, with a link back to the reference, and following either link MUST
move the reader within the note rather than open anything else. The definitions are gathered
there in the order of their first reference and **numbered in that order, whatever the label
says**: `[^14]` cited before `[^2]` is shown as 2. That is what both sources do, and it is why a
label is best a word — `[^rup]` — rather than a number the page will not show. A heading
written above the definitions stays where it was written and ends up with nothing under it; a
note that wants a heading over its sources writes them as a list instead.

A footnote is display only. Neither the reference nor the definition produces an edge, an
attribute or an index entry, and a definition is never a link reference definition (§3.8).
What a definition contains is ordinary text and is read as such: a `[[wikilink]]` written in
one is an edge like any other, since it is the wikilink that makes the edge and not the
footnote around it.

---

### 7.13 Notices

Every note is valid: this specification never validates content (§6.4) and never rejects a note. What an implementation MAY do is tell whoever writes a note where what is drawn will not be what was most likely typed. That is a **notice**: a stable code, a severity, the place in the note, and the section that decides what happens there. A notice MUST NOT be an error, MUST NOT stop a note from being saved or opened, and MUST NOT change the bytes of the note.

A notice is placed by the line and column where it starts and ends, counted from 1 over the whole document, frontmatter included. Its **severity** is `notice` when the page will differ from what was typed, and `hint` when nothing is drawn wrong and the note merely lacks something the specification reserves a place for. An implementation that reports notices reports them under these codes, and MUST NOT report one under a code this table does not declare:

| Code | Severity | Where | What a reader gets |
|---|---|---|---|
| `fence-unclosed` | notice | §3.7 | A fence that is never closed runs to the end of its block — the note, or the quote or list item it opened in — and everything after it is code |
| `math-unclosed` | notice | §7.8 | A `$$` block that is never closed runs to the end of its block, and everything after it is a formula |
| `formula-invalid` | notice | §7.8 | A formula that cannot be typeset is shown as its source |
| `diagram-invalid` | notice | §7.2 | A `mermaid` block its diagram language cannot read is shown as a code block, or as the diagram language's own error |
| `frontmatter-unclosed` | notice | §6.1 | A `---` on the first line with no `---` closing it is no frontmatter: the note has no properties and no name, and the lines are body text |
| `name-missing` | notice | §6.5 | The note has no `name`: it is unnamed, and a link reaches it only through an alias |
| `name-unusable` | notice | §6.5 | A `name` of a shape other than a single text value, or one carrying `#`, `[`, `]` or `\|` (§5.3), leaves the note unnamed |
| `reserved-not-a-list` | notice | §6.4 | `aliases` or `tags` written as a single value rather than a list degrade to an ordinary attribute |
| `aliases-missing` | hint | §6.4 | The note has no `aliases`: only its name catches a link |
| `tags-missing` | hint | §6.4 | The note has no `tags`: it has no subjects to be filtered by |
| `heading-first-level` | notice | §3.3 | The first heading of the body is not level one |
| `heading-skipped-level` | notice | §3.3 | A heading goes down more than one level from the heading before it |
| `footnote-undefined` | notice | §7.12 | A reference with no definition is drawn as its characters, brackets and all |
| `footnote-unreferenced` | notice | §7.12 | A definition nothing references is not drawn |
| `raw-html` | notice | §7.9 | Raw HTML is drawn as text, tags and all |
| `strikethrough-single-tilde` | notice | §4.3 | One tilde on each side strikes nothing, and the tildes stay on the page |
| `link-pending` | hint | §7.4 | A wikilink no note answers is drawn as pending |
| `dashboard-pending` | hint | §5.10 | A link to a dashboard the notebook does not keep is drawn as pending, until one of that name exists |
| `embed-pending` | hint | §7.3 | An embed no note and no kept file answers is drawn as a pending link, not as content; so is an image whose destination names no host and no kept file answers (§5.8), whose description is drawn as pending text |
| `table-unnamed` | notice | §7.15 | A `table` block whose `table` key is missing, empty or written twice names no table, and says so in place of one |
| `table-key-unknown` | notice | §7.15 | A line of a `table` block that is not `key: value` with one of its eight keys: the block says so in place of the table |
| `table-key-invalid` | notice | §7.15 | A key of a `table` block written twice, or a value its key cannot read: the block says so in place of the table |
| `table-column-unknown` | notice | §7.15 | A column the table does not have, named by a key of a `table` block or as a field of its `where`: the block says so in place of the table |
| `table-filter-invalid` | notice | §7.15 | A `where` that is an error (§6.9): the block says so in place of the table |
| `table-pending` | hint | §7.15 | A `table` block naming a table the notebook does not keep says so in place of the table, until one of that name exists (§5.9) |
| `style-key-unknown` | notice | §7.16 | A line of a style block's options that is not `key: value` with one of its five keys, or a key written twice, sets nothing |
| `style-value-invalid` | notice | §7.16 | A value of a style block's options that its key does not take sets nothing |
| `style-unclosed` | notice | §7.16 | A style block never closed runs to the end of the note |
| `contents-key-unknown` | notice | §7.17 | A line of a contents block that is not `key: value` with a key its place takes, a line indented under no group, or a key written twice, sets nothing |
| `contents-value-invalid` | notice | §7.17 | A value its key does not take, or a group written with a value, sets nothing |
| `properties-key-unknown` | notice | §7.18 | A line of a properties block that is not `key: value` with a key its place takes, a line at another indent than its siblings, or a key written twice, sets nothing |
| `properties-value-invalid` | notice | §7.18 | A value its key does not take, or a medium written with a value other than `none`, sets nothing |

The pending codes need the notebook: an implementation reports `link-pending` and `embed-pending` only when it knows which notes and files exist, `table-pending` only when it knows which tables do, and `dashboard-pending` only when it knows which dashboards do; a pending link is a note still to write, and a pending table a table still to create, which is why they are hints. What depends on a table's columns — `table-column-unknown`, a `total` over a column that is not a number, and the errors of `where` that §6.9 leaves to the kind of a field — is reported only when the implementation knows them. An absent `aliases` or `tags` is a hint for the same reason: a reserved key is a guarantee, not a prohibition (§6.4). An empty value counts as absent. Text inside code, inside a comment (§7.6) or inside the frontmatter raises no notice of the body; the lines of a `table` block raise only its own. A notice of a `table` block is placed on the line of the key it is about, and `table-unnamed` on the line that opens the block; a line raises one notice at most, for the first of its mistakes in the order §7.15 lists them, and the columns of a key are checked only once its value can be read.

The table is data too: `spec.json` carries it as `notices`, and the conformance suite says which notices each of its inputs raises (§10).

### 7.14 Parameter references

```markdown
---
name: "Assembly of {{condominium}}"
manager: "{{manager}}"
---
# Assembly of {{condominium}}

Chaired by [[{{manager}}]]. The notation itself is written \{{condominium}}.
```

A **parameter reference** marks where a value goes in a note of a **model**: a notebook written to be copied, whose notes are filled in when a notebook is created from it. It is `{{`, a name and `}}`, and nothing else. No type, requirement, default, expression or condition is written inside it: what a parameter is — its type, whether it is required, its default, its description — is declared by the model, outside its notes, and filling a reference in is the work of the implementation that creates the notebook, which this document does not specify (§1.2). What it specifies is the notation, and what a Reader and an Indexer do with a reference nobody has filled in yet. The double braces are the variables of the templates Obsidian writes notes from (§2), with a name of the author's choosing instead of a fixed few.

**The name** opens with a letter or `_` and goes on in letters, combining marks, digits, `_` and `-`, the same word a callout's type is (§7.1): `{{condomínio}}`, `{{_draft}}`, `{{block-2}}` and `{{注意}}` are references, and `{{123}}`, `{{-}}`, `{{}}` and `{{ some text }}` are not. Two spellings of a name are one parameter once both are normalised to NFC, as `Ação` is one note (§5.3); nothing else is folded, so `{{Client}}` and `{{client}}` are two parameters, and the model that declares one of them is what catches the other. The same parameter may be written any number of times, anywhere a reference is read.

**A reference is exactly `{{`, a name and `}}`, the shortest match**, and anything that does not close as one is text, never an error: `{{{name}}}` is a `{`, a reference and a `}`; `{{a}}{{b}}` is two references; `{{name}` and `{{}}` are text. A reference needs two unescaped `{`, so `\{{name}}` and `{\{name}}` are the characters `{{name}}` (§3.2), and `{{name\}}` never closes, so the run is text. A Writer escapes as `\{{` every `{{` it means literally.

**Where a reference is read.** In text — a paragraph, a heading, a list item, a table cell, a callout's title and body, the text of a link, marked text, a footnote —, in the target and the alias of a wikilink (§5), and in a value of the frontmatter (§6). **Not** inside a code span or a code block, a `mermaid` diagram included, where `A{{text}}` draws a hexagon; not inside mathematics; not in the destination of a link or an image, in an autolink, in a link reference definition or in raw HTML, whether a block or a tag. Each of those is resolved before the text around it (§3.10), and what is inside it is not parsed as text: a reference there is its characters. A parameter in an address would need a rule for encoding the value it is filled in with, and this document declares none.

- **A heading** written with a reference, `## {{client}}`, is a heading like any other: its anchor is derived from its text as written, and an anchor that names it, `[[Note#{{client}}]]`, is display that never takes part in resolution (§5.2). Filled in, the heading and the anchor receive the same value and match.
- **A wikilink whose target writes a reference names no note yet.** It is not resolved (§5.2): it produces **no edge and is not a pending link**, so a model does not report as missing every note it will only name once filled in. A Reader draws it as the parameter it holds, not as a navigation, and `![[{{target}}]]` transcludes nothing. A reference in the alias or the anchor changes nothing: `[[Note|{{c}}]]` and `[[Note#{{s}}]]` are the edge to `Note`, with a reference in what they display.
- **A value of the frontmatter.** A Writer MUST quote a reference that is a whole value, `key: "{{name}}"`, so the frontmatter of a model stays YAML. The subset of §6.2 has no flow mappings, so an unquoted `key: {{name}}` cannot mean one, and a Reader and an Indexer read it as the quoted form. **An attribute any of whose values writes a reference is not indexed** (§6.3): `"{{date}}"` is not an invalid date and not a category of one, it is a value nobody has given yet. `name:` is the exception it always is (§6.5): a `name:` that writes a reference is still the name of the note, its characters as written.

**A Reader MUST draw a reference nobody has filled in as a parameter**: visibly distinguished from the text around it, and never as broken or missing text. It SHOULD keep its characters as written, braces included, so what a reader copies is what the note holds. A Reader has no value to fill a reference in with, and fills none.

**A reference is display, and the bytes are untouched.** It produces no edge, no attribute and no index entry. An editor that draws one draws it over characters the author edits, never as a block that is selected whole, and writing `{{name}}` writes a reference.

A note that already writes `{{` for another purpose — a template of another editor, a sample of a template language — is drawn with a parameter in it. The answer is §3.2's: escape it, or put it in a code span, where documentation of code usually has it already.

A notebook created from a model holds no reference: each one is replaced by its value, and its links, attributes and headings are then ordinary ones. How that is done, and how each type of value is written, belongs to the implementation that creates it.

### 7.15 Table blocks

````markdown
```table
table: expenses
columns: date, description "Expense", amount, status
where: status:pending date:2026-10
sort: date desc
page: 20
total: amount
```
````

A fenced code block whose info string is `table` presents a table of the notebook (§5.9) through a query: the rows the query returns, in the order the block asks, a page at a time. **The block holds the question and never the answer**: the rows stay in the table, and the note keeps the same bytes whatever the table comes to hold. The form, a fenced block that draws what a query returns in place of itself, is Obsidian's `query` block (§2); the language of its filter is §6.9.

**The lines.** Each line of the block is `key: value`: the key is what precedes the first `:` and the value what follows it, both trimmed, and blank lines are ignored. The keys are written in English in every notebook, as the reserved keys of the frontmatter are (§6.4), and there are eight:

| Key | Value | When absent |
|---|---|---|
| `table` | The name of the table (§5.9). Required | The block names no table |
| `columns` | Column names separated by commas, in the order they are drawn, each optionally followed by the label its header shows, in double quotes: `abrir_ate "Open until"`. A comma inside a label is part of it | Every column, in the table's own order, each under its name |
| `where` | A query (§6.9) whose fields are columns | Every row |
| `sort` | Column names separated by commas, each followed by `asc` or `desc`, or by nothing for `asc`; the first decides, and each next one breaks the ties of those before it | The order the rows were added in |
| `page` | Rows per page, a whole number from 1 to 100, in digits | 25 |
| `total` | A column of kind `number`, among those drawn, whose sum over every row the filter returns closes the table — not the sum of one page | No total |
| `format` | Columns of kind `number`, among those drawn, separated by commas, each followed by `plain`: its values, and its total, are written as their digits, with the reader's decimal separator and no separator between groups, as a year or a code is written | Every number in the reader's locale, its digits grouped |
| `title` | Text: what names the table in a contents and on its appendix (§7.17) | The table's name |

A key with an empty value is absent. A column is named as a field of a query is (§6.9), with case and marks folded, so `descricao` names `Descrição`; the header shows each column under the label the block gives it, else as the table writes it, whatever the block wrote.

**The order of rows**, whether a key or a reader asks for it: numbers as numbers, dates in ISO 8601, which orders as text, booleans `false` first, and text and lists by their folded text (§6.9). An empty value comes last in either direction, and rows that tie keep the order they were added in.

**A block that cannot be read is drawn as what is wrong with it**, in place of the table, and never as an empty table or as nothing. That is a block whose `table` key is missing, empty or written twice; a line that is not `key: value`, or whose key is not one of the eight; another key written twice; a value its key cannot read — a column listed twice in one key, a name that is not one word (§5.9), a label never closed, empty or followed by more words, a direction other than `asc` and `desc`, a `page` outside 1 to 100, a `total` over a column that is not a number or is not drawn, a format other than `plain`, or one over a column that is not a number or is not drawn; a column the table does not have, in a key or as a field of `where`; a `where` that is an error (§6.9); and a table the notebook does not keep. Each is a notice (§7.13). A block's mistake stays in the block: the rest of the note draws as written.

**Drawing.** A Reader that reaches the notebook's tables MUST draw the block as a table: a header, the rows of one page, a way to the other pages when there are more, and the total, when there is one, under its column. A value is drawn in the reader's locale — a number with the reader's separators, or as its digits in the `plain` format, a date in the reader's form, a boolean in the reader's words, a list as its items — and always **as text**: nothing in a row is parsed as Markdown, so a `[[link]]` or a `<b>` a row holds is its characters. That keeps rows out of the graph and raw HTML off the page (§7.9).

**The reader's order.** A Reader MAY let a person sort by a column from its header. That order is the reader's and lasts while they read: it MUST NOT change the bytes of the note, and the note opens again in the order its block declares.

**Printing.** A printed note carries, in place of the block, every row the filter returns, and not one page: in the declared order, with the header repeated on each printed page, the total, and a line naming the table, the filter, how many rows it returned and when they were read. Paper has no control to reach the next page, and a table that printed one would read as the whole of it.

**Where no tables are kept**, the block is a code block. A Reader that does not reach a notebook's tables MUST show it as one, its lines as written, and never hide it: §7.2's rule for a diagram, and what keeps the note legible in any editor.

**The block is the note's; the rows are not.** A tool that returns the note returns the block as written and never its rows, as it returns an embed unexpanded (§7.3). Nothing a table holds produces an edge, an attribute or an index entry: what the block gives an Indexer is the reference of §5.9, and that alone.

### 7.16 Style blocks

A passage of a note can be set apart from the style of its notebook: its face, and the alignment of its headings, its text and its tables. The notebook keeps a style for every note it holds, which is where the default belongs; a note says only where a passage differs from it.

```markdown
:::{style}
---
text: justify
headings: center
tables: justify
---
# Ata da assembleia

O condomínio deliberou, por maioria, ...

| Item | Observação |
|------|------------|
| ...  | ...        |
:::
```

**The form is MyST's directive** (§2): a line of three or more colons and `{style}`, at the margin or up to three spaces in, opens the block; a line of colons alone, at least as many, closes it. A `---` on the line right after the opening fence opens the block's **options**, which run to the next `---` and are read as frontmatter is (§6.2): one `key: value` per line, no nesting. With no `---` there, the block has no options and draws what it holds as written. Anything Markdown goes inside, a callout or a `table` block included, and another style block too, closed by its own fence first. A block never closed runs to the end of the note, as a fence does (§3.7). A colon fence inside code is an example and is never read, and a line of colons that closes no block is text.

| Option | Values | Sets |
|---|---|---|
| `font` | `sans`, `serif` | The face of the text and of the headings |
| `headings` | `left`, `center`, `right`, `justify` | The alignment of headings |
| `text` | `left`, `center`, `right`, `justify` | The alignment of paragraphs and list items |
| `tables` | `left`, `center`, `right`, `justify` | The alignment of a table's cells whose column declares none, and of a `table` block's text columns |
| `numbering` | `none`, `decimal` | The numbering of the headings: `decimal` numbers the outline (§3.3) 1, 1.1, 1.2, counted from the highest level it numbers; `none` numbers nothing |

**A number is drawn, never written.** It stands before its heading's text and before the heading's entry in a contents (§7.17), and it is no part of the heading's slug (§3.3) nor of the anchor a link names. A heading in a passage whose numbering is `none` takes no number and advances no counter, so a preface or an appendix can stand outside the count.

Keys and values are compared with case folded. **What wins**, nearest first: a column's own delimiter (`:---:`, `;---;`, §4.1) over `tables`; an inner block over an outer one; a block over the notebook's style; the notebook's style over the drawing a Reader has with none. Justified text SHOULD hyphenate, in the language of whoever reads it. Printing honours all of it.

**A key or a value the block cannot take is ignored, never an error**: it sets nothing, and it is a notice (§7.13, `style-key-unknown`, `style-value-invalid`), as a block never closed is (`style-unclosed`). A line of options that is not `key: value`, and a key written twice, are unknown keys.

**A style block changes nothing an Indexer reads.** A link inside it is an edge as anywhere else (§5), a `^identifier` still names its block (§7.7), and an option becomes no attribute of the note (§6): `name:` or `tags:` written among the options set nothing, which is why a style block goes after the frontmatter, never above it (§6.1). The fences and the options are no content: the line above the `---` that closes the options is no heading (§3.4), and the headings the block holds are the note's own (§3.3).

**Outside MemorySmith** a reader that does not know the directive draws the fence lines as text, the first `---` as a rule and the last line of options as a heading (setext, §3.3). The content is all there, unstyled.

### 7.17 Contents blocks

A note can declare its table of contents: a list of its headings, nested by level, that leads to each of them, and lists of its figures, its tables, its listings, its equations and its attachments.

````markdown
```contents
headings:
  title: Sumário
  depth: 2
print:
  place: start
  headings:
    depth: 3
```
````

**The form is a fenced block whose info string is `contents`** and nothing else, as the `table` block is (§7.15), and the name is Docutils' directive (§2), which lists the headings of the document it is written in. An empty block is the classic contents: the headings, three levels deep. It may stand anywhere below the frontmatter a fenced block can stand, a note may hold more than one, and **it always lists the whole note**, the headings above it included.

**What it lists** is the note's outline (§3.3): its headings at the top level, the ones a style block holds included (§7.16). An entry is its heading as drawn — its inline marks kept, a link drawn as its text, a footnote reference left out — and it leads to the heading's slug (§3.3). The groups are drawn in the order they are written. **A list with no entry is not drawn**, its title included, and a contents none of whose lists has an entry draws nothing in that medium, as `none` does.

**Figures, tables, listings, equations and attachments.** Each kind but the attachments is one sequence, every item numbered in it in the order the items appear, wherever an item stands — in a callout or a list item as at the top level. An entry is the item's caption, then, for a figure or a table, the title the notation already has, then, for a kept file, the description the notebook keeps for it, then its name; an item none of these names is listed by its number alone. No notation is added to give an entry beyond the captions: an author, or an assistant, writes what the notation already has.

- **A figure** is an image alone in its paragraph, in either form, `![alt](x "title")` or `![[photo.jpg]]`: a remote image, or a kept file whose media type is an image's — which its media type decides and never its name (§5.8). An image inside a line of text is not a figure. Its title is the one after its destination; the alt text describes the image for whoever cannot see it and is never its entry. **A diagram is a figure too** (§7.2), in the same sequence as the images, and its entry is its caption or its number alone.
- **A table** is a Markdown table, or a `table` block where a Reader draws one (§7.15), in one sequence, the one a printed note numbers its appendices in. A block's entry is its `title`, else the table it names; a Markdown table's is its caption, else its number alone.
- **A listing** is a code block, fenced or indented, whose info string is not one this specification attaches a rule to: `mermaid`, `table`, `contents` and `properties` are never listings (§3.7).
- **An equation** is a display equation, the `$$` block of §7.8. `$$x$$` within a line is never one.
- **An attachment** is a file the note embeds, `![[file]]`, or names in an image whose destination names no host (§5.8), listed once, at its first reference, in the order they appear. A link never names an attachment (§5.8), so it adds none.

**Captions.** A caption is the paragraph right after its item, separated from it by a blank line, whose text starts with the keyword of the item's kind, compared with case folded: `Figure:`, `Table:`, `Listing:` or `Equation:`. It stays legible in any reader, and a code block's language needs no comment syntax for it.

````markdown
```sql
select 1;
```

Listing: Balance query

$$
E = mc^2
$$

Equation: Mass–energy equivalence
````

`Table:` is Pandoc's and `Listing:` pandoc-crossref's, which reads it in a paragraph next to a code block; this specification reads every caption after its item only. `Figure:` and `Equation:` carry the same form over to kinds no source captions that way (§2). **The blank line is part of the form.** Without it, after a table GFM reads the line as one more row; after an image the line joins the image's paragraph, so the image is no longer alone in it and no longer a figure; after a fence or a closing `$$` the paragraph is text. **A keyword of another kind captions nothing**: `Listing:` after a diagram, `Table:` after a code block, `Equation:` after a table are paragraphs like any other. A caption holds inlines, and a link in one is an edge as in any paragraph (§5); it carries nothing beyond them.

**The line under an item.** A Reader that draws a list of a kind draws under each item of that kind its number, *Figure 1*, *Table 1*, *Listing 1* or *Equation 1* in the reader's words, and its entry. It is drawn only in a medium where the note draws that list, so a note with no such list draws its items as it did. **A caption is drawn as a caption whether or not anything lists it**: under its item, without its keyword, with the item's number before it where its kind is listed — it is text the author wrote and a reader reads anyway. Nothing of this is written into the note.

**The settings are YAML's shape.** A key alone on its line opens a group; the `key: value` lines indented below it belong to it, each at the indent of the first. Keys and values are compared with case folded; a key with an empty value is absent.

| Where | Key | Value | When absent |
|---|---|---|---|
| The root, or a medium | `headings` | A group: the list of the headings | The headings, when nothing names a list |
| Under `headings` | `title` | Text | The Reader's word for the list |
| Under `headings` | `depth` | `1` to `6`: the levels listed, counted from the highest level the outline has | `3` |
| The root, or a medium | `figures`, `tables`, `listings`, `equations`, `attachments` | A group: the list of that kind, which takes `title` | — |
| The root, or a medium | `place` | `start`, `end` | Where the block is written |
| The root | `screen`, `print` | A group of lists and `place` for that medium alone, or `none` | The root's |

**Media.** What the root sets applies to the screen and to print; a `screen` or `print` group sets them for its medium, nearer than the root, as a rule inside `@media` wins over one outside it. A medium draws the lists its group names, or the root's when it names none, and each option is the medium's, then the root's. `none` draws nothing in that medium. A Reader that draws for one medium draws what the block resolves to there, and a printed note carries what `print` declares.

**Where it is drawn.** Where the block is written, unless `place` sends it to the start of the body — below the title and the properties drawn at the top — or to its end. A Reader MAY give a contents to a note that declares none, from settings of its own in this same structure, which are then the defaults of whatever a note's block leaves unset, `place` excepted: a block with no `place` is drawn where it is written, whatever the Reader's settings say, and a note that holds a block draws only its own blocks, so `print: none` is how a note declines a printed contents it would otherwise be given.

**On paper** an entry carries the page its heading lands on, where the Reader lays out pages; on a screen it carries none.

**Inside an embed** (§7.3) a contents block draws nothing: an embed draws another note's content, and the apparatus that leads a reader through a note is the open note's alone. The headings, figures, tables, listings, equations and attachments of an embed never enter the contents of the note that embeds it, and carry no number; a caption there is drawn as a caption, with no number before it.

**A key or a value the block cannot take sets nothing**, and the rest is read: a line that is not `key: value`, a key its place does not take, a line indented under no group or at another indent than its siblings, a key written twice — the first counts — and `screen` or `print` anywhere but the root are `contents-key-unknown`; a value its key cannot read, and a group written with a value, are `contents-value-invalid` (§7.13). A block never closed is the fence of §3.7, `fence-unclosed`.

**A contents block changes nothing an Indexer reads.** An entry leads within the note and is no edge (§5), the lines of the block are code to an Indexer, and a tool that returns the note returns the block as written.

**Where no outline is known**, a Reader that draws the block alone, apart from its note, shows it as the code block it is in any other reader. Elsewhere it is a code block, its settings legible.

### 7.18 Properties blocks

A note can say how its properties — the entries of its frontmatter (§6) — are drawn: which of them, under which title, folded or open, where, and on the screen or in print.

````markdown
```properties
keys: status, responsavel
fold: closed
print:
  place: end
  keys: status, data, responsavel
  title: Registro
```
````

**The form is a fenced block whose info string is `properties`** and nothing else, with the grammar of a contents block (§7.17): `key: value` lines, and a `screen` or `print` group at the root whose lines, indented below it, set that medium alone, or `none` to draw nothing there. Keys and values are compared with case folded; a key with an empty value is absent.

| Key | Value | When absent |
|---|---|---|
| `keys` | The keys drawn, in this order, separated by commas | Every key, the reserved ones first |
| `title` | Text: the title of the drawing | The Reader's |
| `fold` | `open`, `closed`: whether it starts folded | The Reader's |
| `place` | `start`, `end` | Where the block is written |

**`keys` chooses.** The keys it leaves out are not drawn; they stay in the note, and an Indexer reads them as ever. A key it names that the note does not have is drawn as nothing and raises nothing, so one set of settings fits every note of a notebook. **`name` stays the note's title**, drawn at the top whatever the block says: the block decides about the other entries.

**Where it is drawn.** Where the block is written, unless `place` sends it to the start of the body — below the title — or to its end. A note with no block draws its properties at the top, as a Reader always has. A Reader MAY take settings of its own in this same structure, which are then the defaults of whatever a note's block leaves unset, `place` excepted, and say how a note with no block draws its properties; a note that holds a block draws only its own blocks, so `print: none` is how a note keeps its properties off paper. It may stand anywhere below the frontmatter a fenced block can, and a note may hold more than one. Several things drawn at the start or the end follow the order their blocks are written in.

**What a Reader decides.** The block decides which entries are drawn, where, in which medium, under which title and whether they start folded; how they look is the Reader's. A Reader that shows the properties elsewhere than in the note MAY draw none of them in the note whatever a block says.

**Inside an embed** (§7.3) a properties block draws nothing, as an embed draws no properties of the note it embeds.

**A key or a value the block cannot take sets nothing**, and the rest is read: a line that is not `key: value`, a key its place does not take, a line at another indent than its siblings, a key written twice — the first counts — and `screen` or `print` inside a medium are `properties-key-unknown`; a value its key cannot read, and a medium written with a value other than `none`, are `properties-value-invalid` (§7.13). A block never closed is the fence of §3.7, `fence-unclosed`.

**A properties block changes nothing an Indexer reads.** The frontmatter is read as §6 reads it, whatever the block draws of it: a key such as `properties-print: none` in the frontmatter would itself be an attribute of the note (§6.3), which is why the drawing is said in a block and not there.

## 8. Notation not described here

§3 to §7 are the whole of the notation this specification accepts. **Anything not described
there is not part of the specification**, with three consequences that are easy to run together
and mean different things:

- An implementation **MAY render it** however it likes. This document not describing a
  form is not this document forbidding it, and rendering is where an implementation is
  free.
- An implementation **MUST NOT derive meaning from it**: no edge, no attribute, no index
  entry. §1.4 gives an Indexer two readers of content and no others.
- An implementation **MUST NOT claim conformance on account of it**. Conformance is the
  suite passing, and a form outside the suite is outside the claim.

That is the whole rule, and it is deliberately the only one of its kind. A list of the
forms this specification declines would need an entry for every form of every other dialect, it
would grow with each one that ships, and it could never be finished — so it would be
sampled rather than maintained, which is worse than not having it. One rule, stated once,
is complete on the day it is written.

An author who wrote something and got nothing is in the right section. The answer is that
the form is not in §3 to §7, and what to write instead is whatever §3 to §7 does
describe: `tags:` in the frontmatter to group notes by subject, `[[subject]]` to connect a
note to one that deserves a note of its own.

---

## 9. The machine-readable specification

**This document is the specification; the data and the suite are how an implementation proves it.** The document, [`spec.json`](spec.json), the schema that validates it and the conformance suite live together in one package, `@memorysmithapp/markdown-spec`, and the three of them move in the same change.

[`spec.json`](spec.json) carries every notation of §3 to §7 as data: an identifier, which reader decides it, the syntax, a worked example and the observable effect. It is validated by [`schema/spec.schema.json`](schema/spec.schema.json).

It exists so that a specification and an implementation cannot drift apart in prose. An implementation SHOULD build its own documentation, and anything it teaches an agent, from this file rather than from a copy of it.

## 10. The conformance suite

[`tests/conformance.json`](tests/conformance.json) is the executable half of this document: each case is a Markdown input and the links and attributes a conforming Indexer produces from it. A case that exercises a rule about the rest of the notebook — §5.4, §5.5 and §5.8, where what a target becomes depends on what else exists — carries the notes and attachments it needs alongside the input. A case whose expectation is *nothing* — a link inside a code fence, an external destination — is as normative as any other.

A case MAY also carry the parameters its input references (§7.14): the names a Reader draws as parameters, and an implementation that creates a notebook from a model fills in, compared after NFC.

A case MAY also carry the tables its input references (§5.9), and its notebook MAY keep tables, each a name and its columns with their kinds: what a table reference resolves to, and the notices that depend on a table's columns (§7.15), are claims about them. Its notebook MAY keep dashboards too, each a name, for what a link to a dashboard resolves to (§5.10).

A case MAY also carry the notices its input raises (§7.13), and an implementation that reports notices SHOULD produce exactly those. An implementation claiming the Indexer role SHOULD run the suite in its own continuous integration. See [`tests/README.md`](tests/README.md) for the format.

The forms of §3 and §4 carry no cases here, and need none: CommonMark and GFM each ship a suite of their own, and an implementation demonstrates those forms by passing it. What this suite covers is the part nobody else tests, which is the same reason §5 to §7 exist.

## 11. Versioning

This specification carries no version of its own. It is the notation MemorySmith.app reads, it lives in the repository `memorysmithapp/memorysmithapp-markdown` beside the renderer that draws it, and it follows the version of that repository: a notation is added, removed or changed in the same change as the readers that implement it, and the changelog of the repository records it. The package `@memorysmithapp/markdown-spec` carries the same version.

A reference that has to stay stable cites a released version, whose tag carries this document exactly as that version declared it; the `url` of `spec.json` names this document at the tag of the version it was published with.

## 12. Media type

A document written in this specification is `text/markdown`. When the variant is declared per [RFC 7763](https://www.rfc-editor.org/rfc/rfc7763.html) and [RFC 7764](https://datatracker.ietf.org/doc/rfc7764/):

```
Content-Type: text/markdown; charset=utf-8; variant=MemorySmith
```

The variant is not registered with IANA at this version.

---

## Appendix A. Notation at a glance

Every form this document declares, in one table. The last column is the section that governs it; the third says what it does **beyond being rendered**, which for most of §3 is nothing at all.

| Notation | Written | Beyond rendering | § |
|---|---|---|---|
| Paragraph | text, blank line, text | Names a block when it ends in `^id` | 3.1 |
| Backslash escape | `\*literal\*` | The way to write this specification's own notation as text | 3.2 |
| Character reference | `&amp;`, `&#35;` | — | 3.2 |
| ATX heading | `## Title` | Anchor target of a wikilink | 3.3 |
| Setext heading | `Title` over `===` | Anchor target of a wikilink | 3.3 |
| Thematic break | `---`, `***`, `___` | On line 1, opens frontmatter instead | 3.4 |
| Block quote | `> text` | A callout when it opens with `[!type]` | 3.5 |
| Bullet list | `- item` | — | 3.6 |
| Ordered list | `1. item` | — | 3.6 |
| Fenced code block | ` ```lang ` | Suppresses every notation inside, save the keys of a `table` and a `contents` block | 3.7 |
| Indented code block | four spaces | Suppresses every notation inside | 3.7 |
| Link reference definition | `[label]: /url` | — | 3.8 |
| HTML block | `<div>…</div>` | Kept in the bytes, shown as text | 3.9, 7.10 |
| Code span | `` `code` `` | Suppresses every notation inside | 3.11 |
| Emphasis, strong, both | `*a*`, `**a**`, `***a***` | Nests: `**a _b_ c**` | 3.12 |
| Inline link | `[text](url)` | An edge when the target is internal | 3.13, 5.2 |
| Reference link | `[text][label]` | An edge when the target is internal | 3.13, 5.2 |
| Image | `![alt](image.png)` | A remote destination is a request when the note opens | 3.14, 7.10 |
| Image dimensions | `![alt\|100x145](image.png)`, `![alt\|50%](image.png)` | Sizes the image, in pixels or as a share of the page at most; not part of the description | 3.14 |
| Attachment | `![[diagram.png]]`, `![alt](../assets/diagram.png)` | Resolved by name, a path's last segment for an image; never an edge | 5.8 |
| Autolink | `<https://example.org>` | Never an edge | 3.15, 5.2 |
| Raw inline HTML | `<abbr>…</abbr>` | Kept in the bytes, shown as text | 3.16, 7.10 |
| Hard line break | trailing `\` | — | 3.17 |
| Table | `\| a \| b \|` | Cells hold links like any other text; an embed is drawn as a link | 4.1 |
| Justified column | `\|;---;\|` in the delimiter row | The column's cells are justified; this specification's own form, which other readers draw as text | 4.1 |
| Task list item | `- [ ]`, `- [x]` | A toggle writes back one character | 4.2, 7.10 |
| Strikethrough | `~~struck~~` | — | 4.3 |
| Extended autolink | `www.example.org` | Never an edge | 4.4, 5.2 |
| Disallowed raw HTML | `<script>` | Moot here: no raw HTML is rendered | 4.5, 7.10 |
| Wikilink | `[[Target note]]` | An edge, a backlink, pending when unresolved | 5.1 |
| Wikilink with alias | `[[Target\|text]]` | The same edge; the alias is display | 5.1 |
| Wikilink with anchor | `[[Target#Section]]` | The same edge; the anchor is display | 5.2 |
| Embed | `![[Target note]]` | The same edge, plus transclusion | 5.7, 7.3 |
| Markdown link to a note | `[text](Target%20note)` | An edge, by name, once the path and the extension are discarded | 5.1, 5.2 |
| Link to a dashboard | `[[dashboard:Name]]` | A navigation to the dashboard of that name when no note answers the target; never an edge; pending when none exists | 5.10 |
| Frontmatter block | `---` on line 1 | The only source of attributes | 6.1 |
| Short value | `key: value` | An `enum` attribute | 6.3 |
| List value | `key: [a, b]` | A `list` attribute, each value on its own | 6.3 |
| Boolean value | `key: true` | A `boolean` attribute | 6.3 |
| Date value | `key: 2026-09-03` | A `date` attribute, queried by prefix and interval | 6.3, 6.7, 6.8 |
| Reserved keys | `name`, `aliases`, `tags` | The name of the note, spellings that catch a target no name matched, subjects | 6.4 |
| Callout | `> [!warning] Title` | Drawn as a callout, not as a quotation | 7.1 |
| Mermaid diagram | ` ```mermaid ` | Drawn as a diagram, or shown as source; opaque to the link reader; a figure | 7.2, 7.17 |
| Marked text | `==highlight==` | Nothing beyond emphasis | 7.5 |
| Comment | `%%comment%%` | Off the page, kept in the bytes | 7.6 |
| Block identifier | `^article-75` | Names a block; not rendered | 7.7 |
| Block embed | `![[note#^id]]` | The same edge as a plain wikilink | 7.7 |
| Math | `$x$`, `$$x$$` | Drawn as mathematics, or shown as source | 7.8 |
| Table block | ` ```table ` | Draws a table of the notebook through a query, a page at a time, or shows the source; references the table it names, never an edge | 7.15, 5.9 |
| Style block | `:::{style}` over a `---` block of options, closed by `:::` | Draws a passage in its own face and alignment; changes nothing an Indexer reads | 7.16 |
| Contents block | ` ```contents ` | Draws the note's outline as a list of links, on the screen and with page numbers in print; nothing inside an embed; changes nothing an Indexer reads | 7.17, 3.3 |
| Heading slug | `[text](#section)` | Leads to the heading of that slug in the same note; never an edge | 3.3 |
| Properties block | ` ```properties ` | Draws the note's properties as it says: which keys, its title, folded or open, where, per medium; nothing inside an embed; changes nothing an Indexer reads | 7.18 |
| Table caption | `Table: …` in the paragraph after a table | The table's caption, drawn without its keyword; names the table in a contents and on its appendix | 7.17 |
| Figure caption | `Figure: …` in the paragraph after an image alone in its paragraph or a diagram | The figure's caption, drawn without its keyword; names the figure in a contents, before its title | 7.17 |
| Listing caption | `Listing: …` in the paragraph after a code block | The listing's caption, drawn without its keyword; names the listing in a contents | 7.17 |
| Equation caption | `Equation: …` in the paragraph after a `$$` block | The equation's caption, drawn without its keyword; names the equation in a contents | 7.17 |
| Query | `status:pending -draft amount:>=100` | One language for a search and for the filter of a table block | 6.9 |
| Parameter reference | `{{name}}` | Drawn as a parameter until a notebook is created from the model; a wikilink to one is no edge and not pending; a value writing one is not indexed | 7.14, 5.2, 6.3 |
| External link | `[text](https://…)` | Renders as a link; never an edge | 5.2 |
| Prose in frontmatter | over 40 characters | Read and discarded | 6.3 |
| `name:` | in the frontmatter | The name of the note, and the only thing that names it; never an attribute | 5.3, 6.5 |
| Raw HTML | `<div>`, `<abbr>` | Shown as text, never rendered. A security boundary | 7.9 |
| Footnote | `[^label]`, `[^label]: text` | A link to a note at the end; never an edge, never a reference link | 7.12 |

---

## Licence

Creative Commons Attribution 4.0 International (CC BY 4.0). Copyright (c) 2026
MemorySmith.app.

**The text of this specification** — this document and the prose of
[`tests/README.md`](tests/README.md) — is licensed under the Creative Commons
Attribution 4.0 International License. You are free to **share** it, copying and
redistributing it in any medium or format, and to **adapt** it, remixing, transforming and
building upon it for any purpose, even commercially, under one term: **attribution**. You
must give appropriate credit, provide a link to the license and indicate if changes were
made — in any reasonable manner, but never in a way that suggests the licensor endorses
you or your use. The full legal code is at
<https://creativecommons.org/licenses/by/4.0/legalcode>.

**The data and the suite are not covered by it.** `spec.json`,
`schema/spec.schema.json`, `tests/conformance.json` and `tools/check-spec.mjs` are
licensed under the MIT License, in the `LICENSE` file beside this document, so
that an implementation may embed them without an attribution obligation on its output.

**"MemorySmith" is a trademark.** This license grants rights over the text and no rights
over the name: anyone may implement this specification, and only an implementation that
passes the conformance suite may describe itself as conforming to it.
