# @memorysmithapp/markdown-renderer

A React component that draws the body of a MemorySmith note exactly as MemorySmith's reading page does: callouts, wikilinks, embedded notes, task boxes, code with highlighting and diagrams, mathematics, footnotes, the parameters of a model — the notation of the [MemorySmith Markdown Specification](https://www.npmjs.com/package/@memorysmithapp/markdown-spec).

The package knows no API, no router and no i18n library. Everything it needs from the notebook a note lives in reaches it as props, and it never rewrites the note: ticking a task box reports which box, and the host applies it.

## Use

```sh
npm install @memorysmithapp/markdown-renderer react react-dom katex
```

```tsx
import { NoteBody, toggleTaskAt } from '@memorysmithapp/markdown-renderer';
import '@memorysmithapp/markdown-renderer/styles.css';
import 'katex/dist/katex.min.css';

<NoteBody
  markdown={note}                                  // the note as you keep it, frontmatter included
  resolve={(name) => addressOfTheOneNoteNamed(name)} // or null: the link is pending
  keeps={(name) => notebookKeepsAFile(name)}       // reached by an embed, and by an image with no host: ![](../assets/x.png)
  fileOf={(name) => describe(name)}               // { mimeType, bytes, url, description }: drawn by its type, as MemorySmith does
  renderLink={({ href, className, children }) => <a href={href} className={className} onClick={follow(href)}>{children}</a>} // follow: your router's navigate, captured where it is
  loadNote={(name) => fetchTheBodyOf(name)}        // for an embedded note; the package never fetches
  noteAddress={addressOf(note)}                    // the note drawn, so ![[its own name]] reaches the file of that name
  loadNoteAt={(address) => fetchTheNoteAt(address)} // …or another note of that name, told apart by address
  queryTable={(request) => queryYourTable(request)} // the rows a ```table block asks for: one page, the count, the total
  dashboardAddress={(name) => addressOfYourDashboard(name)} // or null: [[dashboard:Name]] is pending
  openTableRow={(view) => showInYourDialog(view)}  // a row clicked, whole: its columns and each value as drawn
  noteStyle={{ font: 'serif', text: 'justify', numbering: 'decimal' }} // the notebook's style: face, alignment of headings, text and tables, and the headings numbered
  contents={{ print: { place: 'start', headings: null } }} // the notebook's contents, for a note with no ```contents block
  properties={{ print: { place: 'end' } }}         // how the notebook draws a note's properties, for a note with no ```properties block
  writable
  onToggleTask={(ordinal) => save(toggleTaskAt(latest(), ordinal))} // a promise locks the item under "Updating…" until it settles
  theme="dark"
  strings={{ footnotes: 'Notas' }}                 // every word left out is MemorySmith's English
/>;
```

Every prop is optional, and every default is the safe one: with no `resolve` every link is pending, with no `keeps` no embed reaches a file. A note comes before a file of the same name, and an embed never reaches the note it is written in: give `noteAddress` for a note you keep, and leave it out for a guidance, a template or a draft, which excludes nothing. A file `fileOf` describes is drawn by its media type, never its name: an image, an audio or a video player, and anything else a card with its type, size, description, *Open* where a browser shows it and *Download*; give `renderAttachment` instead to draw files yourself. A `table` block is drawn as its table through `queryTable`: it hands you the table, the columns, the filter as written, the order, the page and its size and the column to sum, you run the filter and answer the table's columns with their kinds, the page's rows — a number as its digits, so none is rounded — the row count, the total and when you read them; `runTableQuery` answers from rows you hold in memory. On the screen a cell holds one line, the columns keep their widths as the pages turn and the footer its place, and a click on a row, or Enter, shows it whole: in your own dialog through `openTableRow`, else in a native `<dialog>`; a page may also answer `links`, where each of its rows leads, beside `rows`, and `linkColumn`: that column's cell, when drawn, else the first's, is a link drawn as the note's links are, which a click follows without opening the row; the footer says which rows of how many it shows, in `strings.tableShowing`, with Previous and Next, which the `--markdown-pager-*` properties style as your own buttons. A header shows the label the block gives its column, `columns: nome "Vinho"`, else the column's name, and `format: safra plain` writes a number column as its digits, with no grouping; the text columns share the width in proportion to what they hold. A reader sorts by a header for themselves, which asks you again; a block that cannot be answered says why in its place; without `queryTable` the block is a code block. To print, set `printing`, wait until no `[aria-busy="true"]` is left under the note, then print: every block has then asked for every row, and carries its header on each page, its total and a line saying what was read and when. A print command does not wait for an answer, so a note printed with no `printing` carries the page each table was on. Set `tablesAsAppendices` beside `printing` and every table of the note, a `table` block or a Markdown table, prints as an appendix at its end, titled in `strings.tableAppendix`, with a link in `strings.tableAppendixReference` in its place; each appendix is a `section.table-appendix` whose id the link names, so `target-counter()` can number its page and a named `page:` can turn it. In edit mode, `renderLink`, `renderAttachment` and a theme's slots may be drawn in a root of their own, outside your React tree, so what they return must not read your context: a router's `<Link>` throws there, and the block shows its Markdown under a notice instead. With `dashboardAddress`, a `[[dashboard:Name]]` no note answers leads to your dashboard of that name, or is pending when you keep none; a note named `dashboard:Name` still comes first. The stylesheet styles nothing outside `.markdown`. The faces of the default theme are Inter and Space Grotesk, which the page loads.

## Themes

With no theme, a note looks as it does in MemorySmith, in `theme="light"` or `theme="dark"`. To give it your own look, write a theme in your project and pass it:

```tsx
import { defineTheme, NoteBody } from '@memorysmithapp/markdown-renderer';
import '@memorysmithapp/markdown-renderer/styles.css';
import './acme-theme.css';                          // your CSS, under .markdown-theme-acme

const acme = defineTheme({
  name: 'acme',                                    // the root of a note carries .markdown-theme-acme
  schemes: ['light', 'dark'],
  properties: {                                    // level 1: values, no CSS needed
    light: { bg: '#ffffff', text: '#222222', accent: '#e11d48', fontSans: "'IBM Plex Sans', sans-serif" },
    dark: { bg: '#111111', text: '#eeeeee', accent: '#fb7185' },
  },
  icons: { warning: <AlertTriangle />, tip: <Lightbulb /> }, // any icon library
  components: {                                    // level 3: draw a block your way
    table: ({ children }) => <table className="acme-table">{children}</table>,
    callout: ({ kind, title, icon, children }) => (
      <aside className={`acme-callout acme-${kind}`}>
        <header>{icon}{title}</header>
        {children}
      </aside>
    ),
  },
});

<NoteBody markdown={note} theme={acme} scheme="dark" />;
```

- **Properties** name every value the stylesheet reads — colours, faces, sizes, spacing, headings, quotations, tables, callout hues and icons — and are written on the root as `--markdown-*`, so your CSS may set them too.
- **Your CSS** is scoped by `.markdown-theme-<name>`, and reaches the note and nothing else.
- **Slots** — `callout`, `calloutIcon`, `table`, `codeBlock`, `inlineCode`, `heading`, `blockquote`, `embed`, `footnotes`, `taskBox`, `wikilink`, `diagram`, `properties`, `modeSwitch` — are called with the notation already read. A slot decides how a block looks, never what it means: the links it draws go where the host resolved them, a task box reports through the `toggle` it is given, and no raw HTML ever reaches it.

A ` ```contents ` block is the note's table of contents (§7.17): its headings at the top level, nested, each a link to the heading, which carries its slug as its id, prefixed `user-content-`, and as `data-heading`, so a link written as `#deliberações` lands on it too. The block's lines set the title and the depth, `screen` and `print` groups for each medium, or `none`, and `place: start` or `end` to draw it there instead of where it is written. `contents` gives the same settings for a note with no block, and the defaults of one that has a block; with `printing` only `print` is drawn, and otherwise a drawing for one medium is marked `data-media`, which the stylesheet shows only there. Printed, each entry is a link a paginator numbers with `target-counter()`. Inside an embed a block draws nothing. A block also lists `figures:`, `tables:`, `listings:`, `equations:` and `attachments:`: an image alone in its paragraph, remote or a kept file `fileOf` says is an image, and each `mermaid` diagram, in one sequence; each table, a `table` block by its `title:` key and a Markdown table by a `Table: …` paragraph after it; each code block whose info string is not `mermaid`, `table`, `contents` or `properties`, fenced or indented; each `$$` block on lines of its own; and each kept file the note embeds. A paragraph after a blank line that starts with the keyword of its item's kind, `Figure:`, `Table:`, `Listing:` or `Equation:`, is that item's caption, drawn under it without its keyword whatever lists it. An entry is the caption, else the title written, else the file's description, else its name, else the item's number alone, and where a medium lists a kind, each of its items carries a line under it with its number, in `strings.figureNumber`, `strings.tableNumber`, `strings.listingNumber` and `strings.equationNumber`. In edit mode a field under each of these items writes its caption, the keyword included. A list with no entry is not drawn, its title included, and a contents with no entry in any list draws nothing.

The frontmatter is the note's too. The default theme draws it as MemorySmith does: `name` as the title, and the other entries in a block that folds, each key with the icon of its value's shape, lists as chips and dates in `strings.locale`, with a `[[wikilink]]`, a Markdown link or a web address in a value drawn as a link. A theme decides otherwise through the `properties` slot, which may draw nothing, as a host that shows properties elsewhere does:

```tsx
const mine = defineTheme({ name: 'mine', components: { properties: () => null } });
```

A ` ```properties ` block says how they are drawn (§7.18): `keys:` the keys and their order, the rest left out; `title:`; `fold: open` or `closed`; `place: start` or `end` to draw them there rather than where the block is written; and `screen` and `print` groups, or `none`. The name stays the title, at the top. `properties` gives the same settings for a note with no block, and the defaults of one that has a block. The slot is handed the chosen entries with `part` — `whole`, `name` or `entries` — `title` and `fold`, and a slot that draws nothing still draws nothing.

Import `structure.css` instead of `styles.css` for a theme that draws everything itself. A theme names faces; your page loads them.

## Edit

A note the host makes `editable` carries a button at its top right that switches between reading and editing it on the same page. The author edits what they see: marks, headings, lists, tasks, links and the names of notes after `[[`, callouts, tables cell by cell, code, formulas and diagrams with their drawing live, the properties as a form, footnotes and comments. The note is the bytes you gave, and every change comes back whole through `onChange`, unchanged wherever the author did not touch it — the order and quoting of the frontmatter, a list's marker, a table's spacing, a comment, a line break. The package never saves. The toolbar grows out of the switch, which becomes its last control; its first tool undoes every change since editing began, and a right-click on the text opens a menu of the same tools where you are (Shift keeps the browser's); beside the switch, in both modes, Show Markdown opens the note's Markdown, as you have it or would receive it, in a dialog, and Copy Markdown copies it. Those two are reading, so a note that is not `editable` carries them too, without the switch; pass `actions={false}` to hide them, for a print, a preview or an embed.

```tsx
<NoteBody
  markdown={note}
  editable                                        // the switch, at the top right
  onChange={(next) => save(next)}                 // after every change; return the save's promise
  suggest={(typed) => namesOfNotesLike(typed)}    // what [[ offers
  attach={(file, { name, description }, progress) => keepInNotebook(file, name, description, progress)} // the name it is kept under
  files={() => filesOfTheNotebook()}              // what the attach dialog lists: { name, mimeType, bytes, url, description }
  buttons="responsive"                            // the corner's buttons and the dialog's Copy: their word on a wide note; "label" always; "icon", the default, never
/>
```

When `onChange` returns the promise of its save, the editor shows before the switch an icon for whether the last change is *Saving…*, *Saved* or *Not saved*, the last one's icon trying again when clicked, and going back to reading waits for the save, staying in edit when it failed. Return nothing and no status is shown. When there is something to tell the author, resolve the promise with a `SaveOutcome` (the save went through, and they have a choice to make) or reject it with a `SaveRefusal` (it did not, and why): each is a `title`, a `message` and the `actions` to choose from, in your words. The icon then opens a dialog with them; an action's promise is followed like a save, and the author can close the dialog and come back to it:

```tsx
onChange={async (next) => {
  const saved = await save(next);
  if (saved.conflict) throw { title: 'Somebody else wrote this note', message: 'Your edit was not saved.', actions: [
    { label: 'Discard my edit and reload', run: () => reload() },
    { label: 'Save anyway', run: () => save(next, { force: true }) },
  ] } satisfies SaveRefusal;
  if (saved.renamed) return { title: 'Note renamed', message: `${saved.links} links reached the old name.`, actions: [
    { label: 'Keep the links broken', run: () => undefined },
    { label: 'Keep the old name as an alias', run: () => addAlias() },
  ] } satisfies SaveOutcome;
}}
```

While `attach` keeps a file, call `progress({ message, fraction })` with each step in your words — *Sending part 12 of 40*, and `0.3` — and the paperclip shows it, a bar filling when you give the fraction. Reject with `{ message }` (an `AttachRefusal`, not an `Error`) to tell the author why the file was refused; the paperclip says it until they open it again. An `Error` keeps the paperclip's own *The file was not attached*.

Pass the saved note back as `markdown` whenever you like: a text the editor already moved past is not applied over what the author typed since.

`mode` and `onModeChange` let you control the mode yourself, and the words come from `strings` (`edit`, `view` and `editor`). The editor is CodeMirror, loaded the first time a note is edited, so a page that only draws never loads it. To edit without the switch, import it from its own entry point:

```tsx
import { NoteEditor } from '@memorysmithapp/markdown-renderer/edit';

<NoteEditor markdown={note} onChange={setNote} {...host} />;
```

A note that mixes line breaks (CRLF and LF) opens read-only, because the editor could not give it back byte for byte.

## Diagnose

Every note is valid, and nothing here refuses one. What `diagnose` tells a host is where the page will not show what was most likely typed, and what the note lacks that the specification reserves a place for: the notices of [`SPEC.md` §7.13](https://github.com/memorysmithapp/memorysmithapp-markdown/blob/main/packages/markdown-spec/SPEC.md#713-notices). It imports no React and needs no DOM, so it runs in an editor, on a server, or in a tool that writes a note.

```ts
import { diagnose } from '@memorysmithapp/markdown-renderer/diagnose';

const notices = await diagnose(note, {
  resolve: (name) => addressOfTheOneNoteNamed(name), // or reaches; leave both out and no link is pending
  keeps: (name) => notebookKeepsAFile(name),
  tables: (name) => columnsOfTheTableNamed(name), // { name, columns: [{ name, kind }] }, or null
});
// [{ code: 'heading-skipped-level', severity: 'notice', section: '3.3',
//    message: 'This heading skips a level below the heading before it.',
//    line: 12, column: 1, endLine: 12, endColumn: 14 }, …]
```

A `notice` says the page will differ from the text — a fence never closed, a formula KaTeX cannot typeset, a diagram Mermaid cannot read, raw HTML, a footnote with no definition or no reference, a single-tilde strikethrough, a frontmatter never closed, a `name` that leaves the note unnamed or none at all, `aliases` or `tags` that are not a list, a body that does not start at `#` or skips a level, and a `table` block that names no table, holds a key it does not have or cannot read, names a column its table lacks, or filters with a query that cannot be answered. A `hint` says nothing is drawn wrong: no `aliases`, no `tags`, a link or an embed no note answers yet, a link to a dashboard the notebook does not keep, given `dashboardAddress`, a `table` block naming a table the notebook does not keep. Without `tables`, nothing is known of the notebook's tables, so no block is pending and none is checked against its columns. Lines and columns count from 1 over the whole note, frontmatter included, and the `message` is English; a host words it in its own language from the `code`, which is stable. Mermaid is loaded only for a note that holds a diagram, and `diagrams: false` skips it.

The host contract, the stylesheet's properties, the slots and the decisions behind them are in the repository's [`ARCHITECTURE.md`](https://github.com/memorysmithapp/memorysmithapp-markdown/blob/main/docs/ARCHITECTURE.md).

## Licence

[MIT](LICENSE).
