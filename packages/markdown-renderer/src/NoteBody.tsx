import { lazy, Suspense, useMemo, useRef, useState, type ReactNode } from 'react';
import { ICON_EDIT, ICON_VIEW } from './mode-icons.js';
import { ButtonFace, NoteActions, type NoteButtons } from './NoteActions.js';
import { drawSlot } from './slots.js';
import { HOST_KEYS, HostProvider, resolveHost, useDrawing, useHost, type NoteHost, type ResolvedHost } from './host.js';
import { planFootnotes } from './footnotes.js';
import { Markdown } from './Markdown.js';
import { readingPlugins } from './reading.js';
import { bodyStart, hideComments, remoteImageHosts, resolveWikilinks } from './source.js';
import { readProperties } from './properties.js';
import { PropertiesAt, PropertiesContext, PropertiesTop, type PropertiesPlans, type PropertiesScope } from './PropertiesBlock.js';
import { readPropertiesBlock, resolvePropertiesBlock, resolvePropertiesHost } from './properties-block.js';
import { useTaskSaves } from './task-saves.js';
import { taskBoxes } from './tasklist.js';
import { justifies } from './note-style.js';
import { rootStyle } from './theme.js';
import { Transclusion } from './Transclusion.js';
import { splitEmbeds, EMBED_LIMIT } from './embeds.js';
import { embedsDashboard } from './dashboard.js';
import { embeddedLevel } from './heading-level.js';
import { appendixId, planAppendices } from './appendices.js';
import { findStyleBlocks, rangesFor, styleAt, blockAttributes, type StyleRange } from './style-block.js';
import type { StyleNumbering } from './note-style.js';
import { embedsFile } from './embed-target.js';
import { wikilinkAddress } from './wikilink-address.js';
import { planItems, planOutline, type FileKind } from './outline.js';
import { useKeptFiles } from './kept-files.js';
import { readContents, resolveBlock, resolveHost as resolveHostContents } from './contents.js';
import { ContentsAt, ContentsContext, listedIn, type BlockPlans, type ContentsScope } from './ContentsBlock.js';

export interface NoteBodyProps extends NoteHost {
  /**
   * The note as the host keeps it, frontmatter included. It is drawn from these bytes and never
   * rewritten; the frontmatter is drawn as the theme decides.
   */
  readonly markdown: string;
  /**
   * Whether the note offers the switch to edit it, at its top right (#51). Defaults to `false`:
   * no switch, the note only read, with Show and Copy Markdown as `actions` says.
   */
  readonly editable?: boolean;
  /** The mode, for a host that controls it; left out, the note keeps its own, starting from `defaultMode`. */
  readonly mode?: NoteMode;
  /** The mode a note that keeps its own starts in. Defaults to `view`. */
  readonly defaultMode?: NoteMode;
  /** The switch was used: the mode the reader asked for. */
  readonly onModeChange?: (mode: NoteMode) => void;
  /**
   * The note after each change made in edit mode, byte for byte the original wherever it was not
   * edited. The package never saves it; a host that answers with the promise of its save has the
   * editor say whether it was saved, and going back to reading wait for it (#64). The promise may
   * resolve with a `SaveOutcome`, a save that succeeded with something the author must decide, or
   * reject with a `SaveRefusal`, the reason it was refused: either opens, from the save's status,
   * a dialog with the host's words and its actions (#86).
   */
  readonly onChange?: (markdown: string) => unknown;
  /**
   * How every button the note draws around its text shows its word — Show Markdown, Copy Markdown,
   * the switch, and Copy in the dialog of Show Markdown (#96): `icon`, the icon alone; `label`, the
   * icon and the word; `responsive`, the word beside the icon on a note at least
   * `--markdown-button-words-from` wide (560px by default) and hidden on a narrower one. Wherever
   * the word is not drawn, or may be hidden, it is the button's name and its title. Defaults to
   * `icon`, or to `modeButton` when only that is given.
   */
  readonly buttons?: NoteButtons;
  /**
   * The switch alone as its icon or its icon and its word (#92).
   *
   * @deprecated Use `buttons`, which governs the switch and the buttons beside it; this is read
   * only when `buttons` is left out.
   */
  readonly modeButton?: 'icon' | 'label';
  /**
   * Whether the note offers Show Markdown and Copy Markdown at its top right, editable or not:
   * reading a note's Markdown and copying it are reading (#87). Defaults to `true`; `false` hides
   * them, for a print, a preview or an embed.
   */
  readonly actions?: boolean;
}

/** Whether a note is read or edited. */
export type NoteMode = 'view' | 'edit';

/** The editor, loaded the first time a note is edited, so a host that only draws never loads it. */
const NoteEditor = lazy(() => import('./edit/NoteEditor.js').then((module) => ({ default: module.NoteEditor })));

/** The switch between reading and editing, drawn by the theme's slot or as the default theme draws it. */
function ModeSwitch({ mode, display, toggle }: { mode: NoteMode; display: NoteButtons; toggle: () => void }) {
  const host = useHost();
  const slot = host.theme.components?.modeSwitch;
  const label = mode === 'view' ? host.strings.edit : host.strings.view;
  const icon = mode === 'view' ? ICON_EDIT : ICON_VIEW;
  if (slot) return <>{drawSlot(slot, { mode, label, icon, display, toggle })}</>;
  return (
    <button
      type="button"
      className={`mode-switch mode-switch-${display}`}
      data-mode={mode}
      data-buttons={display}
      title={label}
      aria-label={display === 'label' ? undefined : label}
      onClick={toggle}
    >
      <ButtonFace icon={icon} word={label} display={display} wordClass="mode-switch-label" />
    </button>
  );
}

/**
 * The body of a note, drawn as MemorySmith's reading page draws it.
 *
 * It renders inside `.markdown`, so the stylesheet of the package applies, and asks the host for
 * every piece of notebook data through the props of `NoteHost`.
 */
export function NoteBody({
  editable = false,
  mode,
  defaultMode = 'view',
  onModeChange,
  onChange,
  buttons,
  modeButton = 'icon',
  actions = true,
  ...rest
}: NoteBodyProps) {
  const [own, setOwn] = useState<NoteMode>(defaultMode);
  // The author asked to go back to reading, and the editor is finishing: a save, the toolbar folding.
  const [leaving, setLeaving] = useState(false);
  // The last text handed to the host in edit mode, which Show and Copy Markdown give there (#76).
  const handed = useRef<string | null>(null);
  const current: NoteMode = editable ? (mode ?? own) : 'view';
  const display = buttons ?? modeButton;
  if (!editable && !actions) return <NoteView {...rest} />;
  const go = (next: NoteMode) => {
    if (mode === undefined) setOwn(next);
    onModeChange?.(next);
  };
  const toggle = () => {
    if (current === 'view') {
      handed.current = null;
      go('edit');
    } else setLeaving(true);
  };
  const hand = (text: string) => {
    handed.current = text;
    return onChange?.(text);
  };
  const onLeave = (left: boolean) => {
    setLeaving(false);
    if (left) go('view');
  };
  const { writable: _writable, onToggleTask: _toggle, ...host } = rest;
  return (
    <HostOnly host={rest}>
      {(resolved) => {
        // Show and Copy Markdown for whoever reads the note, in both modes (#76, #87), and the
        // switch only where the note is editable.
        const corner = (
          <HostProvider value={resolved}>
            <div className="note-corner">
              {actions && <NoteActions display={display} text={() => (current === 'edit' ? (handed.current ?? rest.markdown) : rest.markdown)} />}
              {editable && <ModeSwitch mode={current} display={display} toggle={toggle} />}
            </div>
          </HostProvider>
        );
        if (current === 'view') return <NoteView {...rest} corner={corner} switched={editable} buttons={display} />;
        return (
          // While the editor loads, the note stays on the page as it was.
          <Suspense fallback={<NoteView {...rest} corner={corner} switched buttons={display} />}>
            <NoteEditor {...host} onChange={hand} corner={corner} buttons={display} autoFocus leaving={leaving} onLeave={onLeave} />
          </Suspense>
        );
      }}
    </HostOnly>
  );
}

/** The host resolved once, for what is drawn around the note. */
function HostOnly({ host, children }: { host: NoteHost; children: (host: ResolvedHost) => ReactNode }) {
  const resolved = useMemo(
    () => resolveHost(host),
    HOST_KEYS.map((key) => host[key]),
  );
  return <>{children(resolved)}</>;
}

/** The note drawn for reading: the page MemorySmith's reading page draws. */
function NoteView({
  markdown,
  writable = false,
  onToggleTask,
  corner,
  switched = false,
  buttons = 'icon',
  ...host
}: NoteHost & { markdown: string; corner?: ReactNode; switched?: boolean; buttons?: NoteButtons }) {
  const given = useMemo(
    () => resolveHost(host),
    // Every member of the contract, so a host that passes the same functions keeps the same host.
    HOST_KEYS.map((key) => (host as NoteHost)[key]),
  );
  // The note itself, which an embed of its own name does not reach (§5.2, #147).
  const resolved = useDrawing(given, host.noteAddress, markdown);
  // The frontmatter is drawn apart from the body, as the theme decides, so the
  // runs start after it. Everything below counts task items from there.
  // Each tick the host answers with a promise locks its item until the save settles.
  const saves = useTaskSaves(onToggleTask);
  const split = bodyStart(markdown);
  const properties = useMemo(() => readProperties(markdown), [markdown]);
  // What a comment holds is never read (§7.6): it leaves before the embeds and the links are found.
  const body = hideComments(markdown.slice(split)).text;

  // The body is cut into runs of text and the embeds between them; each run
  // is parsed on its own, as on MemorySmith's reading page.
  // A note answers an embed before a file of its name does (§5.8, #148).
  const file = embedsFile(resolved);
  // The note's `:::{style}` blocks (§7.16), read on the whole body because one may hold an embed
  // and so reach across runs: their fences and options leave the text, every line kept, and each
  // run is told which of its lines a block holds.
  const styled = useMemo(() => findStyleBlocks(body), [body]);
  const segments = splitEmbeds(styled.text, file, EMBED_LIMIT, embedsDashboard(resolved)).map((segment) =>
    segment.kind === 'text'
      ? {
          ...segment,
          // One resolver for every run: one note is a link, several are the
          // choice, and none is pending and still asks.
          rendered: resolveWikilinks(segment.text, (name) => wikilinkAddress(resolved, name), file),
        }
      : segment,
  );

  /**
   * Whether a click can be mapped back to the bytes at all.
   *
   * The ordinal is counted over the text the PARSER saw, which is the one with
   * the wikilinks already resolved, and it is applied to the text a write
   * sends, which is the original. Those two agree on how many boxes there are
   * and in what order, almost always — and `- [[x]]` is where they do not,
   * because resolving it produces `- [x](/url)`, which is a task box to any
   * GFM reader. Counting on one side and writing on the other would then
   * toggle a different item, silently, which is the worst defect this surface
   * can have. When the two disagree the boxes are read-only: not writing is
   * always better than writing the wrong one.
   */
  const mappable =
    taskBoxes(body).length ===
    segments.reduce((total, segment) => total + ('rendered' in segment ? taskBoxes(segment.rendered).length : 0), 0);

  // The ordinal a click carries is of the WHOLE note, and each rendered run
  // only knows its own. The count carried across the runs is what bridges
  // the two, and it has to include anything above the body.
  let seen = taskBoxes(markdown.slice(0, split)).length;

  /**
   * Whom this note asked the browser to talk to (§7.10).
   *
   * The specification admits three answers about a remote image and forbids
   * only silence: never fetching, fetching on the reader's action, or fetching
   * and saying so. This surface fetches — the destination reaches `<img src>`,
   * and React even preloads it — so this line is the half that says so, and
   * the reason it has to exist is that this is the one of the three answers a
   * person cannot work out from the page.
   *
   * It appears only where it is true, naming the hosts, because a notice on
   * every note would be a thing to scroll past rather than a thing to read.
   * What the request carries is the least the browser sends: `MarkdownImage`
   * draws every remote image with `referrerPolicy="no-referrer"`, so the host
   * is not told the address of the page either.
   */
  const hosts = resolved.remoteNotice ? remoteImageHosts(body) : [];

  // The footnotes of a note an embed cuts (§7.12): each run is handed the
  // definitions of the others and the numbers of the note, and the note's one
  // section is drawn at its end, below the last embed too. Null, and nothing
  // changes, for a note no embed cuts or with no footnote to carry.
  const runs = segments.flatMap((segment) => ('rendered' in segment ? [segment.rendered] : []));
  const footnotes = useMemo(
    () => planFootnotes(runs, runs.length < segments.length, readingPlugins(() => undefined)),
    // The runs and whether an embed cut them are the whole input.
    [runs.join('\u0000'), runs.length < segments.length],
  );
  // The tables printed as appendices at the end of the note (#165): planned over every run, as
  // the footnotes are, so their numbers run across the embeds that cut the note.
  const appendixRuns = resolved.printing && resolved.tablesAsAppendices;
  const blocks = resolved.queryTable !== null;
  const appendices = useMemo(
    () => (appendixRuns ? planAppendices(runs, blocks) : null),
    // The runs and whether a `table` block is a table are the whole input.
    [appendixRuns, blocks, runs.join('\u0000')],
  );
  // The line of the body each segment starts on: a run keeps every line of its text, and an embed
  // stands within one. Where that does not add up, no block is drawn rather than a wrong one.
  const startLines: number[] = [];
  let line = 1;
  for (const segment of segments) {
    startLines.push(line);
    if ('rendered' in segment) line += segment.text.split('\n').length - 1;
  }
  const lined = styled.blocks.length > 0 && line === styled.text.split('\n').length;
  // The outline of the note and its `contents` blocks (§7.17, #173): the slugs of its headings
  // counted across the runs, over the text each is drawn with, and what each block draws in each
  // medium over the host's settings; with no block, what the host's draw where they say.
  const drawnRuns = runs.map((text, index) => footnotes?.runs[index]?.text ?? text);
  // How the heading at a line of a run is numbered (#174): the style block that reaches its line,
  // else the notebook's style.
  const runStarts = segments.flatMap((segment, index) => ('rendered' in segment ? [startLines[index]!] : []));
  const numbering = resolved.noteStyle.numbering ?? 'none';
  const numberingAt = (run: number, line: number): StyleNumbering =>
    (lined && runStarts[run] !== undefined ? styleAt(styled.blocks, runStarts[run]! + line - 1).numbering : undefined) ?? numbering;
  const tableBlocks = resolved.queryTable !== null;
  const outline = useMemo(
    () => planOutline(drawnRuns, numberingAt, tableBlocks),
    [drawnRuns.join('\u0000'), numbering, JSON.stringify(styled.blocks), tableBlocks],
  );
  // The note's figures, tables and attachments (#175): a kept file is a figure when its media type
  // is an image's, which only the host says, so what it says of each file is asked first.
  const keptNames = useMemo(() => [...new Set(outline.kept.map((reference) => reference.name))].filter((name) => resolved.keeps(name)), [outline, resolved.keeps]);
  const files = useKeptFiles(resolved, keptNames);
  const items = useMemo(() => {
    const kindOf = (name: string, form: 'image' | 'embed'): FileKind => {
      if (!resolved.fileOf) return form === 'image' ? 'image' : 'other';
      const file = files.get(name);
      if (file === undefined) return 'pending';
      return file?.mimeType.startsWith('image/') ? 'image' : 'other';
    };
    return planItems(outline, kindOf, resolved.keeps);
  }, [outline, files, resolved.fileOf, resolved.keeps]);
  const contentsScope = useMemo((): { scope: ContentsScope; placed: readonly BlockPlans[] } => {
    const blocks = outline.blocks.map((source): BlockPlans => {
      const { settings } = readContents(source);
      return { screen: resolveBlock(settings, resolved.contents, 'screen'), print: resolveBlock(settings, resolved.contents, 'print') };
    });
    const host: BlockPlans[] =
      blocks.length === 0 ? [{ screen: resolveHostContents(resolved.contents, 'screen'), print: resolveHostContents(resolved.contents, 'print') }] : [];
    const placed = [...blocks, ...host];
    return {
      scope: {
        kind: 'note',
        headings: outline.headings,
        items,
        files,
        blocks,
        listed: listedIn(placed),
        printing: resolved.printing,
        appendices: Boolean(appendices),
      },
      placed,
    };
  }, [outline, items, files, resolved.contents, resolved.printing, appendices]);
  // What each `properties` block draws in each medium, over the host's settings, and with none, what
  // the host's draw: the entries at the top, as always, unless they say otherwise (#172).
  const propertiesScope = useMemo((): { scope: PropertiesScope; placed: readonly PropertiesPlans[] } => {
    const blocks = outline.propertiesBlocks.map((source): PropertiesPlans => {
      const { settings } = readPropertiesBlock(source);
      return { screen: resolvePropertiesBlock(settings, resolved.properties, 'screen'), print: resolvePropertiesBlock(settings, resolved.properties, 'print') };
    });
    const host: PropertiesPlans[] =
      blocks.length === 0 ? [{ screen: resolvePropertiesHost(resolved.properties, 'screen'), print: resolvePropertiesHost(resolved.properties, 'print') }] : [];
    return { scope: { kind: 'note', properties, blocks, printing: resolved.printing }, placed: [...blocks, ...host] };
  }, [outline, properties, resolved.properties, resolved.printing]);
  // A run marks the figures, tables, listings, equations and attachments a list leads to, and only
  // those: a note with no such list draws its items exactly as before (#175, #184). Which images are
  // figures it is told whatever lists them, since a figure's caption is drawn either way.
  const marked = contentsScope.scope.kind === 'note' ? contentsScope.scope.listed : null;
  const any = (kind: 'figures' | 'tables' | 'listings' | 'equations' | 'attachments') => Boolean(marked && (marked[kind].screen || marked[kind].print));
  const markedOf = (index: number) => {
    const plan = items.runs[index];
    return {
      ...(plan ? { figureKinds: plan.figures.map((number) => number !== null) } : {}),
      ...(plan && any('figures') ? { figures: plan.figures } : {}),
      ...(plan && any('tables') ? { tables: plan.tables } : {}),
      ...(plan && any('listings') ? { listings: plan.listings } : {}),
      ...(plan && any('equations') ? { equations: plan.equations } : {}),
      ...(plan && any('attachments') ? { attachments: plan.attachments } : {}),
    };
  };
  const placed = (place: 'start' | 'end') => contentsScope.placed.map((plans, index) => <ContentsAt key={`${place}-${index}`} plans={plans} place={place} />);
  let run = 0;

  return (
    <HostProvider value={resolved}>
      <ContentsContext.Provider value={contentsScope.scope}>
      <PropertiesContext.Provider value={propertiesScope.scope}>
      {/* The root of the note carries the theme, which is where the stylesheet
          sets its values from the host's custom properties. */}
      <div
        className={`markdown markdown-theme-${resolved.theme.name}${corner ? ' has-note-corner' : ''}${switched ? ' has-mode-switch' : ''}${corner && buttons === 'responsive' ? ' has-responsive-buttons' : ''}`}
        data-theme={resolved.scheme}
        style={rootStyle(resolved.theme, resolved.scheme, resolved.noteStyle)}
        // Justified text hyphenates in the reader's language, which the browser has to be told (#164).
        lang={justifies(resolved.noteStyle) ? resolved.strings.locale : undefined}
      >
        {corner}
        {/* The frontmatter is content: read here, drawn as the theme decides. */}
        <PropertiesTop properties={properties} plans={propertiesScope.placed} printing={resolved.printing} />
        {placed('start')}
        {segments.map((segment, index) => {
          if (!('rendered' in segment)) {
            // Its headings go below the last heading of the note before it, or below the title (§7.3, #199).
            const runsBefore = segments.slice(0, index).filter((each) => 'rendered' in each).length;
            const above = outline.headings.filter((heading) => heading.run < runsBefore).at(-1)?.level ?? 0;
            const embed = <Transclusion key={index} target={segment.target} anchor={segment.anchor} source={segment.source} level={embeddedLevel(above)} />;
            // An embed a style block holds is drawn in that block's style.
            const style = lined ? styleAt(styled.blocks, startLines[index]!) : {};
            if (Object.keys(style).length === 0) return embed;
            const { className, style: css, ...attributes } = blockAttributes(style, resolved.strings.locale) as { className: string[]; style?: string };
            // The attributes as the page writes them: `dataText` is `data-text`.
            const written = Object.fromEntries(Object.entries(attributes).map(([name, value]) => [name.replace(/^data([A-Z])/, (_, first: string) => `data-${first.toLowerCase()}`), value]));
            return (
              <div key={index} className={className.join(' ')} style={cssObject(css)} {...written}>
                {embed}
              </div>
            );
          }
          const base = seen;
          seen += taskBoxes(segment.rendered).length;
          // The run's place among the runs, counted here: `footnotes?.runs[run++]` counted nothing
          // when the note had no footnotes, and every run then took the first one's place.
          const current = run++;
          const first = appendices?.first[current];
          const runOutline = outline.runs[current];
          const planned = footnotes?.runs[current];
          return (
            <Markdown
              key={index}
              // The text the ordinal is counted over, stated rather than left to
              // a default: it is the one the parser reports offsets into, and
              // `mappable` above is what makes it safe to write back through.
              // A planned run is the same text with definitions appended after
              // it, so every box keeps the offset it had.
              source={planned?.text ?? segment.rendered}
              onToggleTask={onToggleTask && ((ordinal, checked) => saves.toggle(base + ordinal, checked))}
              taskSave={(ordinal) => saves.stateOf(base + ordinal)}
              writable={writable && mappable}
              {...(planned ? { footnotes: { refs: planned.refs } } : {})}
              {...(appendices && first !== undefined ? { appendices: { first, appendices: appendices.appendices } } : {})}
              styles={lined ? rangesFor(styled.blocks, startLines[index]!, startLines[index]! + segment.text.split('\n').length - 1) : NO_STYLES}
              {...(runOutline ? { outline: { ...runOutline, ...markedOf(current), tableBlocks } } : {})}
            >
              {planned?.text ?? segment.rendered}
            </Markdown>
          );
        })}
        {/* Its boxes, if a footnote holds any, are drawn read-only: they are
            not where the ordinals of the runs count them. */}
        {footnotes && (
          <Markdown footnotes="section" outline={{ slugs: [], firstBlock: outline.blocks.length }}>
            {footnotes.section}
          </Markdown>
        )}
        {placed('end')}
        {propertiesScope.placed.map((plans, index) => (
          <PropertiesAt key={`properties-end-${index}`} plans={plans} place="end" />
        ))}
        {appendices && appendices.appendices.length > 0 && (
          <div className="table-appendices">
            {appendices.appendices.map((appendix) => (
              <section key={appendix.number} id={appendixId(appendix.number)} className="table-appendix" data-table-kind={appendix.table === null ? 'markdown' : 'block'}>
                <h2 className="table-appendix-title">{resolved.strings.tableAppendix(appendix)}</h2>
                <Markdown>{appendix.source}</Markdown>
              </section>
            ))}
          </div>
        )}
        {hosts.length > 0 && <p className="remote-notice">{resolved.strings.remoteImages(hosts)}</p>}
        {/* Where a save is said to whoever hears the page: once, politely, never by the item itself. */}
        {writable && onToggleTask && (
          <p className="visually-hidden" role="status" aria-live="polite">
            {saves.announcement && resolved.strings[saves.announcement]}
          </p>
        )}
      </div>
      </PropertiesContext.Provider>
      </ContentsContext.Provider>
    </HostProvider>
  );
}

/** A run with no style block: given, so it does not look for one in text whose fences are gone. */
const NO_STYLES: readonly StyleRange[] = [];

/** A block's custom properties, as the `style` of a React element. */
function cssObject(css: string | undefined): Record<string, string> | undefined {
  if (!css) return undefined;
  return Object.fromEntries(css.split(';').map((pair) => [pair.slice(0, pair.indexOf(':')), pair.slice(pair.indexOf(':') + 1)]));
}
