/**
 * A note's contents drawn (`SPEC.md` §7.17, #173, #175, #184): the lists a `contents` block, or the
 * host's settings, resolve to, in the medium the note is drawn for, and the line under a figure or
 * a table that a list of figures or of tables leads to.
 *
 * Which note is drawn is a context: `NoteBody` provides the note's outline, its figures, tables and
 * attachments, and what each of its blocks resolves to; an embed provides `embedded`, where a block
 * draws nothing, the apparatus of navigation being the open note's alone; and with neither — a run
 * drawn on its own — a block is the code block it is in any other reader.
 *
 * Printed by a host that says so (`printing`), only the print settings are drawn. Otherwise the
 * screen's are drawn, and the print's beside them marked `data-media`, which the stylesheet shows
 * only on paper, so a print the browser makes on its own is the print the settings declared.
 */

import { createContext, useContext, type ReactNode } from 'react';
import { toJsxRuntime } from 'hast-util-to-jsx-runtime';
import { toHast } from 'mdast-util-to-hast';
import type { Nodes as MdastNodes } from 'mdast';
import { Fragment, jsx, jsxs } from 'react/jsx-runtime';
import { useHost, type KeptFile } from './host.js';
import { InPageAnchor } from './InPageAnchor.js';
import { CONTENTS_LISTS, samePlan, type ContentsList, type ContentsMedium, type ContentsPlace, type ContentsPlan } from './contents.js';
import type { AttachmentItem, CaptionedEntry, FigureItem, ItemKind, NoteItems, OutlineHeading, OutlineNode, TableEntry } from './outline.js';
import { appendixId } from './appendices.js';

/** What each `contents` block of a note draws, by medium. */
export interface BlockPlans {
  readonly screen: ContentsPlan | null;
  readonly print: ContentsPlan | null;
}

/** In which media a note draws a list of a kind, which is where the line under its items is drawn. */
export type ListedIn = Readonly<Record<ContentsList, { readonly screen: boolean; readonly print: boolean }>>;

/** The note a contents is drawn in. */
export type ContentsScope =
  | {
      readonly kind: 'note';
      readonly headings: readonly OutlineHeading[];
      readonly items: NoteItems;
      /** What each kept file is, as the host said, for a figure's or an attachment's description. */
      readonly files: ReadonlyMap<string, KeptFile | null | undefined>;
      /** What each block of the note draws, by its ordinal. */
      readonly blocks: readonly BlockPlans[];
      readonly listed: ListedIn;
      readonly printing: boolean;
      /** Whether the tables print as appendices, where a table's entry leads instead (#165). */
      readonly appendices: boolean;
    }
  | { readonly kind: 'embedded' };

export const ContentsContext = createContext<ContentsScope | null>(null);

/** The scope of an embedded note, where no contents is drawn. */
export const EMBEDDED: ContentsScope = { kind: 'embedded' };

/** The media each kind is listed in, over every plan a note draws. */
export function listedIn(plans: readonly BlockPlans[]): ListedIn {
  const kinds: readonly ContentsList[] = CONTENTS_LISTS;
  const has = (medium: ContentsMedium, kind: ContentsList) => plans.some((plan) => plan[medium]?.lists.some((list) => list.kind === kind) ?? false);
  return Object.fromEntries(kinds.map((kind) => [kind, { screen: has('screen', kind), print: has('print', kind) }])) as unknown as ListedIn;
}

/**
 * A `contents` block where it is written: what it draws here in each medium, nothing inside an
 * embed, and its code block where no note's outline is known.
 */
export function ContentsBlock({ ordinal, fallback }: { ordinal: number | null; fallback: ReactNode }) {
  const scope = useContext(ContentsContext);
  if (scope === null) return <>{fallback}</>;
  if (scope.kind === 'embedded') return null;
  const plans = ordinal === null ? undefined : scope.blocks[ordinal];
  if (!plans) return <>{fallback}</>;
  return <ContentsAt plans={plans} place={null} />;
}

/** The contents that resolve to `place` — `null` for where a block is written — in each medium. */
export function ContentsAt({ plans, place }: { plans: BlockPlans; place: ContentsPlace | null }) {
  const scope = useContext(ContentsContext);
  if (scope === null || scope.kind !== 'note') return null;
  const at = (plan: ContentsPlan | null): ContentsPlan | null => (plan && plan.place === place ? plan : null);
  if (scope.printing) {
    const print = at(plans.print);
    return print ? <ContentsNav plan={print} medium={null} /> : null;
  }
  const screen = at(plans.screen);
  const print = at(plans.print);
  if (screen && print && samePlan(screen, print)) return <ContentsNav plan={screen} medium={null} />;
  return (
    <>
      {screen && <ContentsNav plan={screen} medium="screen" />}
      {print && <ContentsNav plan={print} medium="print" />}
    </>
  );
}

interface Branch {
  readonly heading: OutlineHeading;
  readonly children: Branch[];
}

/** The headings within `depth` levels of the highest, nested under the heading above them. */
function branches(headings: readonly OutlineHeading[], depth: number): Branch[] {
  const top = Math.min(...headings.map((heading) => heading.level));
  const roots: Branch[] = [];
  const stack: { level: number; children: Branch[] }[] = [{ level: 0, children: roots }];
  for (const heading of headings) {
    if (heading.level >= top + depth) continue;
    while (stack.length > 1 && stack[stack.length - 1]!.level >= heading.level) stack.pop();
    const branch: Branch = { heading, children: [] };
    stack[stack.length - 1]!.children.push(branch);
    stack.push({ level: heading.level, children: branch.children });
  }
  return roots;
}

/** Inlines of the note, as an entry draws them. */
export function inlines(content: readonly OutlineNode[]): ReactNode {
  const tree = toHast({ type: 'paragraph', children: content } as unknown as MdastNodes);
  const root = tree.type === 'element' ? { type: 'root' as const, children: tree.children } : tree;
  return toJsxRuntime(root as Parameters<typeof toJsxRuntime>[0], { Fragment, jsx, jsxs });
}

function Headings({ branches }: { branches: readonly Branch[] }) {
  return (
    <ol className="contents-entries">
      {branches.map(({ heading, children }) => (
        <li key={heading.id} className="contents-item">
          <InPageAnchor href={`#${heading.id}`} className="contents-entry">
            {heading.number !== null && (
              <>
                <span className="contents-number">{heading.number}</span>{' '}
              </>
            )}
            {inlines(heading.content)}
          </InPageAnchor>
          {children.length > 0 && <Headings branches={children} />}
        </li>
      ))}
    </ol>
  );
}

/**
 * What names a kept file or a remote image: the title written, else the file's description, else
 * its name (#175).
 */
export function FileLabel({ name, title }: { name: string; title: string | null }) {
  const scope = useContext(ContentsContext);
  const file = scope?.kind === 'note' ? scope.files.get(name) : undefined;
  return <>{title || file?.description || name}</>;
}

/** What names a table: its caption, else a block's title or table, else nothing beyond its number. */
function TableLabel({ table }: { table: TableEntry }) {
  if (table.caption) return <>{inlines(table.caption)}</>;
  return <>{table.title ?? ''}</>;
}

/**
 * What names a figure (#175, #184): its `Figure:` caption, else an image's title, its file's
 * description or its name; a diagram with no caption, nothing beyond its number.
 */
function FigureLabel({ figure }: { figure: FigureItem }) {
  if (figure.caption) return <>{inlines(figure.caption)}</>;
  if (figure.diagram) return null;
  return <FileLabel name={figure.name} title={figure.title} />;
}

function Figures({ figures }: { figures: readonly FigureItem[] }) {
  const { strings } = useHost();
  return (
    <ol className="contents-entries">
      {figures.map((figure) => (
        <li key={figure.id} className="contents-item">
          <InPageAnchor href={`#${figure.id}`} className="contents-entry">
            <span className="contents-number">{strings.figureNumber(figure.number)}</span>
            {(figure.caption || !figure.diagram) && (
              <>
                {' '}
                <FigureLabel figure={figure} />
              </>
            )}
          </InPageAnchor>
        </li>
      ))}
    </ol>
  );
}

/** The listings or the equations (#184): each its number and its caption, or its number alone. */
function Captioned({ items, number }: { items: readonly CaptionedEntry[]; number: (number: number) => string }) {
  return (
    <ol className="contents-entries">
      {items.map((item) => (
        <li key={item.id} className="contents-item">
          <InPageAnchor href={`#${item.id}`} className="contents-entry">
            <span className="contents-number">{number(item.number)}</span>
            {item.caption && <> {inlines(item.caption)}</>}
          </InPageAnchor>
        </li>
      ))}
    </ol>
  );
}

function Tables({ tables, appendices }: { tables: readonly TableEntry[]; appendices: boolean }) {
  const { strings } = useHost();
  return (
    <ol className="contents-entries">
      {tables.map((table) => (
        <li key={table.id} className="contents-item">
          <InPageAnchor href={`#${appendices ? appendixId(table.number) : table.id}`} className="contents-entry">
            <span className="contents-number">{strings.tableNumber(table.number)}</span> <TableLabel table={table} />
          </InPageAnchor>
        </li>
      ))}
    </ol>
  );
}

function Attachments({ attachments }: { attachments: readonly AttachmentItem[] }) {
  return (
    <ol className="contents-entries">
      {attachments.map((attachment) => (
        <li key={attachment.id} className="contents-item">
          <InPageAnchor href={`#${attachment.id}`} className="contents-entry">
            <FileLabel name={attachment.name} title={attachment.title} />
          </InPageAnchor>
        </li>
      ))}
    </ol>
  );
}

/**
 * One drawn contents: each of its lists that has an entry, under its title (#181). A list with no
 * entry is not drawn, title included, and a contents none of whose lists has one draws nothing, as
 * `none` does; while a figure's file is not known yet it is an empty `nav`, hidden and busy, so a host
 * that prints waits for the figures that may still come.
 */
function ContentsNav({ plan, medium }: { plan: ContentsPlan; medium: ContentsMedium | null }) {
  const { strings } = useHost();
  const scope = useContext(ContentsContext);
  if (scope?.kind !== 'note') return null;
  const titles: Record<ContentsList, string> = {
    headings: strings.contentsHeadings,
    figures: strings.contentsFigures,
    tables: strings.contentsTables,
    listings: strings.contentsListings,
    equations: strings.contentsEquations,
    attachments: strings.contentsAttachments,
  };
  const entries: Record<ContentsList, number> = {
    headings: scope.headings.length,
    figures: scope.items.figures.length,
    tables: scope.items.tables.length,
    listings: scope.items.listings.length,
    equations: scope.items.equations.length,
    attachments: scope.items.attachments.length,
  };
  const lists = plan.lists.filter((list) => entries[list.kind] > 0);
  // A figure is known once its file is: until then the contents is busy, and a host that prints waits.
  const busy = scope.items.pending && plan.lists.some((list) => list.kind === 'figures');
  if (lists.length === 0 && !busy) return null;
  return (
    <nav className="contents" data-media={medium ?? undefined} aria-busy={busy || undefined} hidden={lists.length === 0 || undefined}>
      {lists.map((list) => {
        const title = list.title ?? titles[list.kind];
        return (
          <section key={list.kind} className="contents-list" data-list={list.kind} aria-label={title}>
            <p className="contents-title">{title}</p>
            {list.kind === 'headings' && <Headings branches={branches(scope.headings, list.depth)} />}
            {list.kind === 'figures' && <Figures figures={scope.items.figures} />}
            {list.kind === 'tables' && <Tables tables={scope.items.tables} appendices={scope.appendices} />}
            {list.kind === 'listings' && <Captioned items={scope.items.listings} number={strings.listingNumber} />}
            {list.kind === 'equations' && <Captioned items={scope.items.equations} number={strings.equationNumber} />}
            {list.kind === 'attachments' && <Attachments attachments={scope.items.attachments} />}
          </section>
        );
      })}
    </nav>
  );
}

/** The list each kind of item is listed in. */
const LIST_OF: Readonly<Record<ItemKind, ContentsList>> = { figure: 'figures', table: 'tables', listing: 'listings', equation: 'equations' };

/**
 * The line under a figure, a table, a listing or an equation (#175, #184): its caption, always,
 * without its keyword; and the item's number in each medium where the note lists that kind, and
 * nowhere else, so a note with no list draws its items as before. An image with no caption is the
 * one drawn `inline`, in its paragraph, with what names it after its number; a `table` block names
 * itself, its `entry`, after its number too (#186); any other item with none has its number alone.
 */
export function Caption({ kind, number, inline = false, entry = null, children }: { kind: ItemKind; number: number | null; inline?: boolean; entry?: ReactNode; children?: ReactNode }) {
  const scope = useContext(ContentsContext);
  const { strings } = useHost();
  const note = scope?.kind === 'note' ? scope : null;
  const listed = note && number !== null ? note.listed[LIST_OF[kind]] : { screen: false, print: false };
  const media: (ContentsMedium | null)[] = note?.printing
    ? listed.print
      ? [null]
      : []
    : listed.screen && listed.print
      ? [null]
      : [...(listed.screen ? ['screen' as const] : []), ...(listed.print ? ['print' as const] : [])];
  const written = Array.isArray(children) ? children.length > 0 : children !== undefined && children !== null && children !== '';
  if (kind === 'figure' && inline) {
    if (media.length === 0 || number === null || !note) return null;
    const figure = note.items.figures.find((each) => each.number === number);
    return (
      <>
        {media.map((medium) => (
          <span key={medium ?? 'all'} className="figure-caption" data-media={medium ?? undefined}>
            <span className="caption-number">{strings.figureNumber(number)}</span> {figure && <FigureLabel figure={figure} />}
          </span>
        ))}
      </>
    );
  }
  if (!written && media.length === 0) return null;
  const numbers = { figure: strings.figureNumber, table: strings.tableNumber, listing: strings.listingNumber, equation: strings.equationNumber };
  const label = numbers[kind](number ?? 0);
  return (
    <p className={`${kind}-caption`} data-media={!written && media.length === 1 && media[0] ? media[0] : undefined}>
      {media.map((medium) =>
        !written && entry ? (
          <span key={medium ?? 'all'} data-media={medium ?? undefined}>
            <span className="caption-number">{label}</span> {entry}
          </span>
        ) : (
          <span key={medium ?? 'all'} className="caption-number" data-media={medium ?? undefined}>
            {label}
            {written ? ' ' : ''}
          </span>
        ),
      )}
      {children}
    </p>
  );
}
