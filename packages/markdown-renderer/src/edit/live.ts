/**
 * The page the editor draws over the note's text (ADR-006).
 *
 * The text is the model, and nothing here changes it: each construct the analysis finds is drawn
 * by decorations — its notation hidden and its content styled while the cursor is elsewhere, its
 * notation shown, dimmed, while the cursor is in it; a block drawn by the reading surface's own
 * components in place of its lines until the cursor enters it, and then its lines as source.
 */

import { EditorSelection, Facet, Prec, StateEffect, StateField, type EditorState, type Extension, type Range } from '@codemirror/state';
import { Decoration, EditorView, keymap, ViewPlugin, WidgetType, type DecorationSet, type ViewUpdate } from '@codemirror/view';
import katex from 'katex';
import { Component, createElement, Fragment, useLayoutEffect, type ErrorInfo, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { followable } from '../address.js';
import { highlightTree, languageToLoad, loadGrammar } from '../highlight.js';
import { HostProvider, resolveHost, type ResolvedHost } from '../host.js';
import { embedReach } from '../embed-target.js';
import { MarkdownImage } from '../Markdown.js';
import { highlightLanguage } from '../highlight.js';
import { analyze, type Analysis, type Construct } from './analyze.js';
import { DEFAULT_METRICS, estimateHeight, lineHeightOf, measureLines, measuredHeight, rememberHeight, withinReason, type BlockKind, type BlockMetrics } from './heights.js';
import { AddProperties, CalloutBlock, ContentsPreview, ItemCaption, PropertiesPreview, ImageBlock, PropertiesBlock, reveal, Snippet, StyleSummary, TableBlock } from './blocks.js';
import { justifies, styleProperties, type NoteStyle } from '../note-style.js';
import { caretAt, sourceOffsetOf } from './click-source.js';
import { LanguageControl } from './LanguageControl.js';
import { toggleTaskBox } from './commands.js';
import { findStyleBlocks, styleAt } from '../style-block.js';
import { planOutline } from '../outline.js';

/** What the drawn blocks read: the host the note is edited under. */
export interface EditorEnvironment {
  readonly host: ResolvedHost;
}

export const editorEnvironment = Facet.define<EditorEnvironment, EditorEnvironment>({
  combine: (values) => values[0] ?? { host: resolveHost({}) },
});

/** The note's text with `\n` between lines, whose offsets are the editor's positions. */
export function textOf(state: EditorState): string {
  return state.doc.sliceString(0, state.doc.length, '\n');
}

/** The analysis of the note, kept with the state and made again when the text changes. */
export const analysisField = StateField.define<Analysis>({
  create: (state) => analyze(textOf(state)),
  update: (analysis, transaction) => (transaction.docChanged ? analyze(textOf(transaction.state)) : analysis),
});

/** Says the editor took or lost the focus. */
export const setFocused = StateEffect.define<boolean>();
/** A grammar a code block names has arrived: its tokens can be coloured now (#84). */
export const grammarArrived = StateEffect.define<string>();

/** The editor's metrics changed: the blocks made from now on estimate their height by them (#91). */
const setBlockMetrics = StateEffect.define<BlockMetrics>();

/** A block's height was learned before it was drawn: the blocks are made again with it (#94). */
const heightsLearned = StateEffect.define<null>();

/** The metrics of the editor's text column, which a drawn block estimates its height by (#91). */
export const metricsField = StateField.define<BlockMetrics>({
  create: () => DEFAULT_METRICS,
  update: (metrics, transaction) => {
    for (const effect of transaction.effects) if (effect.is(setBlockMetrics)) return effect.value;
    return metrics;
  },
});

/** Reads the editor's metrics again whenever its geometry changes, and keeps them when they moved. */
const metricsWatcher = ViewPlugin.define((view) => {
  let destroyed = false;
  const check = () =>
    view.requestMeasure({
      read: () =>
        withinReason({
          width: view.contentDOM.clientWidth,
          lineHeight: view.defaultLineHeight,
          charWidth: view.defaultCharacterWidth,
          ...measureLines(view.dom),
        }),
      write: (next) => {
        const now = view.state.field(metricsField);
        const lines = (metrics: BlockMetrics) =>
          [...(metrics.headings ?? []), ...(metrics.code ? [metrics.code] : [])].map((each) => `${each.lineHeight.toFixed(1)}/${each.charWidth.toFixed(2)}/${each.padding.toFixed(1)}/${each.inset.toFixed(1)}`).join();
        const moved =
          Math.abs(next.width - now.width) >= 1 ||
          Math.abs(next.lineHeight - now.lineHeight) >= 0.5 ||
          Math.abs(next.charWidth - now.charWidth) >= 0.05 ||
          lines(next) !== lines(now);
        // Not inside the measure, where CodeMirror takes no transaction.
        if (moved) queueMicrotask(() => destroyed || view.dispatch({ effects: setBlockMetrics.of(next) }));
      },
    });
  check();
  return {
    update: (update: ViewUpdate) => {
      if (update.geometryChanged) check();
    },
    destroy: () => {
      destroyed = true;
    },
  };
});

/** Whether the editor has the focus: a construct is shown as source only to an author who is in it. */
const focusField = StateField.define<boolean>({
  create: () => false,
  update: (focused, transaction) => {
    for (const effect of transaction.effects) if (effect.is(setFocused)) return effect.value;
    return focused;
  },
});

// ── Widgets ──────────────────────────────────────────────────────────────────

/**
 * What a drawn block shows when drawing it threw — a host's `renderLink` that needs the host's own
 * context, which a block's root, outside the host's tree, does not carry (#90): its lines as written,
 * under a notice, so a failure never hides a part of the note. A click on it shows its source.
 */
class BlockBoundary extends Component<{ host: ResolvedHost; source: string; children?: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }
  override componentDidCatch(error: unknown, info: ErrorInfo): void {
    // React reports a caught error only in development; the host is told in every build.
    console.error('A block of the note could not be drawn:', error, info.componentStack);
  }
  override render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    const notice = this.props.host.strings.editor.blockFailed;
    if (!this.props.source) return createElement('span', { className: 'cm-ms-block-failed', title: notice });
    return createElement(
      'div',
      { className: 'cm-ms-block-failed', role: 'note' },
      createElement('p', { className: 'cm-ms-block-failed-notice' }, notice),
      createElement('pre', null, this.props.source),
    );
  }
}

/** The React roots the widgets mounted, unmounted when CodeMirror lets the widget go. */
const roots = new WeakMap<HTMLElement, { unmount: () => void; observer: ResizeObserver | null; render: (node: ReactNode, source: string, identity: string) => void }>();

/** The widget an element draws now: one made again for the same block takes its element over (#99). */
const drawing = new WeakMap<HTMLElement, BlockWidget>();

/** How long a block made again holds the height it was drawn at, at most, while it draws (#99). */
const HOLD_MS = 2000;

/** Tells its block it was drawn, once React has put it in the page. */
function Drawn({ onDrawn, children }: { onDrawn: () => void; children?: ReactNode }) {
  useLayoutEffect(onDrawn);
  return createElement(Fragment, null, children);
}

/**
 * Draws `node` in `element` with React, under the editor's host. `held` is the height the block
 * was drawn at before, which the element keeps until what it draws is as tall — the root draws on
 * React's schedule, and an element left empty meanwhile would let the page collapse under the
 * author (#99).
 */
function mount(view: EditorView, element: HTMLElement, node: ReactNode, source: string, identity: string, measured: (height: number) => void, held?: number): void {
  const root = createRoot(element);
  let holding = held !== undefined && held > 0;
  if (holding) element.style.minHeight = `${held}px`;
  const release = () => {
    holding = false;
    element.style.minHeight = '';
  };
  const timer = holding ? setTimeout(release, HOLD_MS) : undefined;
  // Released once what it draws fills the height it holds: the content's own box, margins aside.
  const check = () => {
    if (!holding || typeof document.createRange !== 'function') return;
    const range = document.createRange();
    range.selectNodeContents(element);
    if (range.getBoundingClientRect().height >= held! * 0.9) {
      clearTimeout(timer);
      release();
    }
  };
  const render = (next: ReactNode, text: string, drawn: string) => {
    const { host } = view.state.facet(editorEnvironment);
    // Drawn on React's own schedule: CodeMirror builds its widgets inside its update, which may run
    // inside a React commit, where React cannot be asked to render synchronously. Keyed by what it
    // draws: the same block is drawn again in place, another one replaces it at once on commit,
    // what was drawn before staying until then (#99).
    root.render(
      createElement(HostProvider, { value: host }, createElement(BlockBoundary, { key: drawn, host, source: text }, createElement(Drawn, { onDrawn: check }, next))),
    );
  };
  render(node, source, identity);
  // A block whose content arrives later — an embed, a diagram — changes its height after it is
  // measured; the editor is told so, or the lines below it would be placed by the old height.
  const observer =
    typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(() => {
          check();
          if (!holding) measured(element.getBoundingClientRect().height);
          view.requestMeasure();
        });
  observer?.observe(element);
  roots.set(element, {
    unmount: () => {
      clearTimeout(timer);
      root.unmount();
    },
    observer,
    render,
  });
}

function unmount(element: HTMLElement): void {
  const mounted = roots.get(element);
  if (!mounted) return;
  roots.delete(element);
  mounted.observer?.disconnect();
  // Not during CodeMirror's update, which may be inside React's own commit.
  queueMicrotask(() => mounted.unmount());
}

/** What a drawn block is besides how it is drawn. */
interface BlockOptions {
  /** A block drawn within a line, whose height is the line's. */
  readonly inline?: boolean;
  /** The lines it stands for, shown as written when drawing it fails (#90), and what it estimates by. */
  readonly source?: string;
  /** What it draws, for its estimate (#91); a block of no kind estimates two lines. */
  readonly kind?: BlockKind;
  /** The editor's metrics when it was made. */
  readonly metrics?: BlockMetrics;
  /** The style of the style block it stands in (#166): custom properties, and a language to hyphenate in. */
  readonly style?: { readonly properties: Readonly<Record<string, string>>; readonly lang: string | null };
}

/** A block drawn with React in place of lines of the note. */
class BlockWidget extends WidgetType {
  readonly inline: boolean;
  readonly source: string;
  constructor(
    readonly key: string,
    readonly host: ResolvedHost,
    readonly draw: (view: EditorView) => ReactNode,
    /** Whether a click on it shows its source; a block with controls of its own handles its clicks. */
    readonly revealsOnClick: boolean,
    readonly options: BlockOptions = {},
  ) {
    super();
    this.inline = options.inline ?? false;
    this.source = options.source ?? '';
    this.estimate = this.estimateNow();
  }
  /** What it is remembered by once measured: what it draws, wherever in the note it stands. */
  get identity(): string {
    return `${this.options.kind ?? 'block'}\u0000${this.source}`;
  }
  /**
   * The height it is laid out at until drawn, read when it is made: a block whose height was learned
   * since — measured, or measured ahead of being drawn (#94) — is made again with it, so CodeMirror
   * reads the new one, and keeps its drawing through `updateDOM`.
   */
  private readonly estimate: number;
  override eq(other: BlockWidget): boolean {
    return other.key === this.key && other.host === this.host && other.estimate === this.estimate;
  }
  /**
   * A block of the same kind made again — because it moved, the host was given again, its
   * estimate was learned or its source changed — keeps its element: it is drawn again in it, with
   * this widget's positions and the host as it is now (#94, #99). The same source keeps its React
   * tree; another source replaces it on commit, so the element is never left empty.
   */
  override updateDOM(dom: HTMLElement, view: EditorView, from: BlockWidget): boolean {
    const mounted = roots.get(dom);
    if (!mounted || from.inline !== this.inline || from.options.kind !== this.options.kind || from.revealsOnClick !== this.revealsOnClick) return false;
    drawing.set(dom, this);
    if (from.key !== this.key || from.host !== this.host) mounted.render(this.draw(view), this.source, this.identity);
    return true;
  }
  toDOM(view: EditorView): HTMLElement {
    const element: HTMLElement = document.createElement(this.inline ? 'span' : 'div');
    element.className = this.inline ? 'cm-ms-inline-block' : 'cm-ms-block';
    // A block a style block holds is drawn in its style, as its lines are (#166).
    for (const [name, value] of Object.entries(this.options.style?.properties ?? {})) element.style.setProperty(name, value);
    if (this.options.style?.lang) element.lang = this.options.style.lang;
    drawing.set(element, this);
    const metrics = view.state.field(metricsField);
    const held = this.inline ? undefined : measuredHeight(this.identity, metrics);
    // Remembered for what the element draws now, which a widget made again may have changed.
    const measured = (height: number) => rememberHeight((drawing.get(element) ?? this).identity, view.state.field(metricsField), height);
    mount(view, element, this.draw(view), this.source, this.identity, measured, held);
    element.addEventListener('mousedown', (event) => {
      const target = event.target as HTMLElement;
      // A control's, or a press in a frame its controls hold busy — a field focused, a handle
      // dragged, the click a touch on them leaves behind — never shows the source (#107).
      if (target.closest('[data-ms-control], [data-ms-busy]')) return;
      // CodeMirror hands the editor no event from inside a drawn block: a link around it is followed here (#112).
      if (event.metaKey || event.ctrlKey) {
        followLinkAround(event, view, element);
        return;
      }
      // A picture sized in place, as a table is edited in place, shows its source from its button or
      // the keyboard, never from a click (#112); kept from placing the caret beside it, which would.
      if (target.closest('[data-ms-in-place]')) {
        event.preventDefault();
        return;
      }
      const widget = drawing.get(element) ?? this;
      if (!widget.revealsOnClick) return;
      event.preventDefault();
      // Where the text clicked is written in the source (#102); else at the end of its first line,
      // after a callout's title or a diagram's fence.
      const start = blockStart(view, element, widget.key);
      const caret = caretAt(event.clientX, event.clientY);
      const offset = caret ? sourceOffsetOf(element, widget.source, caret.node, caret.offset) : null;
      reveal(view, offset === null ? view.state.doc.lineAt(start).to : Math.min(start + offset, view.state.doc.length));
    });
    // A link inside a drawn block is followed with a modifier only, as in the text.
    element.addEventListener('click', (event) => {
      const anchor = (event.target as HTMLElement).closest('a');
      if (anchor && !(event.metaKey || event.ctrlKey)) event.preventDefault();
    });
    return element;
  }
  override destroy(element: HTMLElement): void {
    unmount(element);
  }
  override ignoreEvent(): boolean {
    return true;
  }
  /**
   * The height CodeMirror lays the block out at until it is drawn, which it reads once, when the
   * block is made: the height it was drawn at before at this width, or its estimate (#91).
   */
  override get estimatedHeight(): number {
    return this.estimate;
  }
  private estimateNow(): number {
    const metrics = this.options.metrics ?? DEFAULT_METRICS;
    const kind = this.options.kind;
    // Within a line only an image estimates, as tall as the line it stands in (#91).
    if (this.inline && !kind) return -1;
    return measuredHeight(this.identity, metrics) ?? (kind ? estimateHeight(kind, this.source, metrics) : 2 * metrics.lineHeight);
  }
}

/**
 * Where the lines a drawn block stands for start. `posAtDOM` answers the end of the line before a
 * block widget, so the start is read from the decoration that drew it, the one nearest that answer.
 */
function blockStart(view: EditorView, element: HTMLElement, key: string): number {
  const near = view.posAtDOM(element);
  let found = -1;
  view.state.field(decorationsField).between(Math.max(0, near - 1), Math.min(view.state.doc.length, near + 1), (from, _to, decoration) => {
    const widget = decoration.spec.widget as unknown;
    if (widget instanceof BlockWidget && widget.key === key) {
      found = from;
      return false;
    }
    return undefined;
  });
  return found === -1 ? near : found;
}

/**
 * Nothing drawn, at the start of a line CodeMirror would estimate too short — a heading, larger than
 * the text and spaced from it — telling it how tall the line is until it is drawn (#94). CodeMirror
 * lays a line out at the tallest of its widgets' estimates and its own, so this only ever raises it.
 */
class LineEstimate extends WidgetType {
  constructor(readonly height: number) {
    super();
  }
  override eq(other: LineEstimate): boolean {
    return other.height === this.height;
  }
  toDOM(): HTMLElement {
    const element = document.createElement('span');
    element.className = 'cm-ms-line-estimate';
    return element;
  }
  override get estimatedHeight(): number {
    return this.height;
  }
}

/** A heading's number, as the style numbers the outline (#174), drawn before its text. */
class HeadingNumberWidget extends WidgetType {
  constructor(readonly number: string) {
    super();
  }
  override eq(other: HeadingNumberWidget): boolean {
    return other.number === this.number;
  }
  toDOM(): HTMLElement {
    const element = document.createElement('span');
    element.className = 'heading-number cm-ms-heading-number';
    element.textContent = `${this.number} `;
    element.setAttribute('aria-hidden', 'true');
    return element;
  }
}

/**
 * The number of each heading of the body, by its line in the document, where the notebook's style
 * or a style block numbers them (#174); empty where nothing does.
 */
function headingNumbers(text: string, bodyFrom: number, numbering: 'none' | 'decimal' | undefined, firstLine: number): Map<number, string> {
  const numbers = new Map<number, string>();
  const body = text.slice(bodyFrom);
  if (numbering !== 'decimal' && !/^[ \t]*numbering:/m.test(body)) return numbers;
  const found = findStyleBlocks(body);
  const outline = planOutline([found.text], (_run, line) => styleAt(found.blocks, line).numbering ?? numbering ?? 'none');
  for (const heading of outline.headings) if (heading.number !== null) numbers.set(firstLine + heading.line - 1, heading.number);
  return numbers;
}

class BulletWidget extends WidgetType {
  override eq(): boolean {
    return true;
  }
  toDOM(): HTMLElement {
    const element = document.createElement('span');
    element.className = 'cm-ms-bullet';
    element.textContent = '•';
    element.setAttribute('aria-hidden', 'true');
    return element;
  }
}

class TaskWidget extends WidgetType {
  constructor(readonly checked: boolean) {
    super();
  }
  override eq(other: TaskWidget): boolean {
    return other.checked === this.checked;
  }
  toDOM(view: EditorView): HTMLElement {
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.className = 'cm-ms-task';
    box.checked = this.checked;
    box.disabled = view.state.readOnly;
    box.addEventListener('mousedown', (event) => {
      event.preventDefault();
      const at = view.posAtDOM(box);
      const transaction = toggleTaskBox(view.state, at);
      if (transaction) view.dispatch({ ...transaction, userEvent: 'input.toggle' });
    });
    return box;
  }
  override ignoreEvent(): boolean {
    return false;
  }
}

/** What a rule and a formula's row are drawn at by the default theme, before they are measured (#91). */
const RULE_HEIGHT = 33;
const MATH_ROW = 32;
const MATH_MARGINS = 32;

/** The closing fence of a style block, drawn as the end of what it holds (#166). */
class StyleEndWidget extends WidgetType {
  override eq(): boolean {
    return true;
  }
  toDOM(): HTMLElement {
    const end = document.createElement('div');
    end.className = 'cm-ms-style-end';
    end.setAttribute('aria-hidden', 'true');
    return end;
  }
  override get estimatedHeight(): number {
    return 8;
  }
}

class RuleWidget extends WidgetType {
  override eq(): boolean {
    return true;
  }
  toDOM(): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'cm-ms-rule';
    wrap.appendChild(document.createElement('hr'));
    return wrap;
  }
  override get estimatedHeight(): number {
    return RULE_HEIGHT;
  }
}

class MathWidget extends WidgetType {
  constructor(
    readonly tex: string,
    readonly display: boolean,
  ) {
    super();
  }
  override eq(other: MathWidget): boolean {
    return other.tex === this.tex && other.display === this.display;
  }
  toDOM(): HTMLElement {
    const element = document.createElement(this.display ? 'div' : 'span');
    element.className = this.display ? 'cm-ms-math-block' : 'cm-ms-math';
    // A formula KaTeX cannot typeset shows its source, as on the page (§7.8).
    katex.render(this.tex, element, { throwOnError: false, displayMode: this.display, strict: 'ignore' });
    return element;
  }
  /** A formula's rows, each a line of KaTeX's display, within its margins (#91). */
  override get estimatedHeight(): number {
    return this.display ? MATH_MARGINS + MATH_ROW * this.tex.split('\\\\').length : -1;
  }
  override ignoreEvent(): boolean {
    return false;
  }
}

/**
 * A Markdown image's alt text, address and title, when its address is one the page follows: a
 * bare destination, or one in `<>` that may hold spaces, `<assets/diagram final.png>`.
 */
function readImage(source: string): { alt: string; address: string; title: string | undefined } | null {
  const match = /^!\[((?:\\.|[^\]\\])*)\]\(\s*(?:<([^>\n]*)>|([^\s)]+))(?:\s+(?:"([^"]*)"|'([^']*)'))?\s*\)$/.exec(source);
  const address = match ? followable(match[2] ?? match[3] ?? '') : '';
  return match && address ? { alt: match[1] ?? '', address, title: match[4] ?? match[5] } : null;
}

/**
 * An image drawn as the page draws it, by the page's own component: with its description and the
 * dimensions it declares (`SPEC.md` §3.14), and as the kept file it names when its address names
 * no host (§5.8, #104), so edit mode asks nothing of a path under the page either.
 */
function drawImage({ alt, address, title }: { alt: string; address: string; title: string | undefined }): ReactNode {
  return createElement(MarkdownImage, { className: 'cm-ms-image', src: address, alt, ...(title === undefined ? {} : { title }) });
}

// ── Decorations ──────────────────────────────────────────────────────────────

const hide = Decoration.replace({});
const syntax = Decoration.mark({ class: 'cm-ms-syntax' });
const line = (className: string) => Decoration.line({ class: className });
const mark = (className: string, attributes?: Record<string, string>) => Decoration.mark({ class: className, attributes });

/** The kinds drawn as blocks in place of their lines. */
const BLOCK_KINDS = new Set<Construct['kind']>(['frontmatter', 'callout', 'table', 'mathBlock', 'embed', 'rule', 'code']);

function build(state: EditorState): DecorationSet {
  const { constructs, bodyFrom } = state.field(analysisField);
  const { host } = state.facet(editorEnvironment);
  const metrics = state.field(metricsField);
  const focused = state.field(focusField);
  const doc = state.doc;
  const text = textOf(state);
  const ranges = state.selection.ranges;
  const out: Range<Decoration>[] = [];
  const covered: { from: number; to: number }[] = [];
  /** The level of each heading, by its line's number, which its estimate is made for (#94). */
  const headingLevels = new Map<number, number>();

  /** Whether the author's cursor or selection is on this range, ends included. */
  const touches = (from: number, to: number) => focused && ranges.some((range) => range.from <= to && range.to >= from);
  /** The whole lines a construct takes, its last line break left out. */
  const linesOf = (from: number, to: number) => {
    const end = to > from && text[to - 1] === '\n' ? to - 1 : to;
    return { from: doc.lineAt(from).from, to: doc.lineAt(end).to };
  };
  const alone = (from: number, to: number) => {
    const lines = linesOf(from, to);
    return /^[ \t]*$/.test(text.slice(lines.from, from)) && /^[ \t]*$/.test(text.slice(to, lines.to));
  };
  const inCovered = (from: number, to: number) => covered.some((block) => from >= block.from && to <= block.to);
  const eachLine = (from: number, to: number, className: string) => {
    const lines = linesOf(from, to);
    for (let at = doc.lineAt(lines.from).number; at <= doc.lineAt(lines.to).number; at++) out.push(line(className).range(doc.line(at).from));
  };
  // The style blocks of the note (§7.16, #166): what each line they hold is set as, the innermost
  // block winning, written on the line, and on a block drawn in place of lines.
  const styleBlocks = constructs.flatMap((construct) => (construct.kind === 'styleBlock' ? [construct] : []));
  const styleOfLine = new Map<number, { readonly properties: Record<string, string>; readonly lang: string | null; readonly css: string }>();
  if (styleBlocks.length > 0) {
    const merged = new Map<number, NoteStyle>();
    for (const styleBlock of [...styleBlocks].sort((a, b) => a.depth - b.depth)) {
      if (styleBlock.content.from > styleBlock.content.to || styleBlock.content.from >= doc.length) continue;
      const first = doc.lineAt(styleBlock.content.from).number;
      const last = doc.lineAt(Math.min(styleBlock.content.to, doc.length)).number;
      for (let at = first; at <= last; at++) merged.set(at, { ...(merged.get(at) ?? {}), ...styleBlock.style });
    }
    for (const [at, style] of merged) {
      const properties = styleProperties(style);
      styleOfLine.set(at, { properties, lang: justifies(style) ? host.strings.locale : null, css: Object.entries(properties).map(([name, value]) => `${name}:${value}`).join(';') });
    }
  }
  // The `contents` blocks met so far, and what their drawing depends on besides their lines: the
  // note's headings (#173).
  let contentsSeen = 0;
  let propertiesSeen = 0;
  /** The number of each heading, by its line, read the first time a heading needs it (#174). */
  let numbers: Map<number, string> | null = null;
  let signature: string | null = null;
  const headingsSignature = (): string =>
    (signature ??= constructs.flatMap((construct) => (construct.kind === 'heading' ? [text.slice(construct.from, construct.to)] : [])).join('\n'));
  const block = (from: number, to: number, kind: BlockKind, key: string, draw: (view: EditorView) => ReactNode, revealsOnClick = true) => {
    const lines = linesOf(from, to);
    const source = text.slice(lines.from, lines.to);
    const style = styleOfLine.get(doc.lineAt(lines.from).number);
    out.push(
      Decoration.replace({ widget: new BlockWidget(style ? `${key}\u0000${style.css}` : key, host, draw, revealsOnClick, { source, kind, metrics, ...(style ? { style } : {}) }), block: true }).range(lines.from, lines.to),
    );
    covered.push(lines);
  };
  const after = (to: number, key: string, draw: (view: EditorView) => ReactNode, source: string) => {
    const lines = linesOf(to, to);
    out.push(Decoration.widget({ widget: new BlockWidget(key, host, draw, false, { source, kind: 'preview', metrics }), block: true, side: 1 }).range(lines.to));
  };

  if (bodyFrom === 0) {
    out.push(Decoration.widget({ widget: new BlockWidget('add-properties', host, (view) => createElement(AddProperties, { view }), false, { kind: 'add-properties', metrics }), block: true, side: -1 }).range(0));
  }

  // A style block's fences and options are drawn as what it sets while the author is elsewhere, and
  // as their lines when the author is on them (§7.16, #166).
  for (const styleBlock of styleBlocks) {
    const notation = { from: styleBlock.open.from, to: styleBlock.options?.to ?? styleBlock.open.to };
    const open = touches(notation.from, notation.to) || (styleBlock.close !== null && touches(styleBlock.close.from, styleBlock.close.to));
    if (open) {
      eachLine(notation.from, notation.to, 'cm-ms-style-source');
      if (styleBlock.close) eachLine(styleBlock.close.from, styleBlock.close.to, 'cm-ms-style-source');
      continue;
    }
    const source = text.slice(notation.from, notation.to);
    const style = styleBlock.style;
    out.push(Decoration.replace({ widget: new BlockWidget(`style:${notation.from}:${source}`, host, () => createElement(StyleSummary, { style }), true, { source, kind: 'style', metrics }), block: true }).range(notation.from, notation.to));
    covered.push(notation);
    if (styleBlock.close) {
      out.push(Decoration.replace({ widget: new StyleEndWidget(), block: true }).range(styleBlock.close.from, styleBlock.close.to));
      covered.push({ from: styleBlock.close.from, to: styleBlock.close.to });
    }
  }
  for (const [at, style] of styleOfLine) {
    if (at > doc.lines) continue;
    out.push(Decoration.line({ attributes: { class: 'cm-ms-styled', style: style.css, ...(style.lang ? { lang: style.lang } : {}) } }).range(doc.line(at).from));
  }

  // The caption of a diagram, a listing, an equation or an image figure is its field (#184): drawn in
  // place of its paragraph, and of the blank line before it, while the author is elsewhere, and under
  // the item when it has none; among the note's lines when the author is on it.
  for (const construct of constructs) {
    if (construct.kind !== 'captioned' || !alone(construct.from, construct.to)) continue;
    const { caption, item, embed } = construct;
    const end = construct.to;
    const itemLines = linesOf(construct.from, end);
    const draw = (view: EditorView) => createElement(ItemCaption, { view, end, caption, kind: item, embed });
    if (caption) {
      const lines = { from: Math.min(itemLines.to + 1, doc.length), to: linesOf(caption.from, caption.to).to };
      if (touches(lines.from, lines.to)) continue;
      const source = text.slice(lines.from, lines.to);
      const drawCaption = (view: EditorView) => createElement(ItemCaption, { view, end, caption, kind: item, embed, source });
      out.push(
        Decoration.replace({ widget: new BlockWidget(`caption:${end}:${source}`, host, drawCaption, false, { source, kind: 'caption', metrics }), block: true }).range(lines.from, lines.to),
      );
      covered.push(lines);
    } else {
      // Under an embed it is drawn only once the host says the file is an image, so it is laid out as nothing until then.
      out.push(Decoration.widget({ widget: new BlockWidget(`caption:${end}:${item}:${embed ?? ''}`, host, draw, false, { source: '', kind: embed === null ? 'caption' : 'embed-caption', metrics }), block: true, side: 2 }).range(itemLines.to));
    }
  }

  // Blocks first: what a drawn block covers is not decorated again.
  for (const construct of constructs) {
    if (!BLOCK_KINDS.has(construct.kind) || inCovered(construct.from, construct.to)) continue;
    const { from, to } = construct;
    const lines = linesOf(from, to);
    const open = touches(lines.from, lines.to);
    const source = text.slice(lines.from, lines.to);
    switch (construct.kind) {
      case 'frontmatter':
        if (open) eachLine(from, to, 'cm-ms-yaml');
        else block(from, to, 'frontmatter', `front:${source}`, (view) => createElement(PropertiesBlock, { view, to }), false);
        break;
      case 'callout':
        if (!alone(from, to)) break;
        if (open) eachLine(from, to, `cm-ms-callout-source`);
        else {
          const marker = { ...construct.marker, type: construct.type, fold: construct.fold };
          block(from, to, 'callout', `callout:${from}:${source}`, (view) => createElement(CalloutBlock, { view, text: source, marker }));
        }
        break;
      case 'table': {
        if (!alone(from, to)) break;
        // Its `Table:` paragraph is drawn by the block, as the field under it (#182): the block
        // covers it, and shows it among the table's lines when the author is on either.
        const caption = construct.caption;
        const end = caption ? linesOf(caption.from, caption.to).to : lines.to;
        if (touches(lines.from, end)) eachLine(from, caption?.to ?? to, 'cm-ms-table-source');
        else block(from, caption?.to ?? to, 'table', `table:${from}:${text.slice(lines.from, end)}`, (view) => createElement(TableBlock, { view, from, to, caption }), false);
        break;
      }
      case 'mathBlock':
        if (!alone(from, to)) break;
        if (open) {
          eachLine(from, to, 'cm-ms-code-line');
          const preview = `$$\n${construct.tex}\n$$`;
          after(to, `math-preview:${construct.tex}`, () => createElement(Snippet, { text: preview }), preview);
        } else {
          out.push(Decoration.replace({ widget: new MathWidget(construct.tex, true), block: true }).range(lines.from, lines.to));
          covered.push(lines);
        }
        break;
      case 'embed':
        if (open) out.push(mark('cm-ms-wikilink').range(from, to));
        // A kept image is sized from the image itself (#98); a note's embed draws no image of its own.
        else if (embedReach(host, construct.target) === 'file') block(from, to, 'embed', `embed:${source}`, (view) => createElement(ImageBlock, { view, source }, createElement(Snippet, { text: source })));
        else block(from, to, 'embed', `embed:${source}`, () => createElement(Snippet, { text: source }));
        break;
      case 'rule':
        if (!alone(from, to)) break;
        if (open) out.push(syntax.range(from, to));
        else {
          out.push(Decoration.replace({ widget: new RuleWidget(), block: true }).range(lines.from, lines.to));
          covered.push(lines);
        }
        break;
      case 'code': {
        const diagram = construct.language === 'mermaid' && construct.open !== null;
        if (diagram && !open && alone(from, to)) {
          block(from, to, 'diagram', `diagram:${source}`, () => createElement(Snippet, { text: source }));
          break;
        }
        // A `table` block is drawn as the table it asks for while the author is elsewhere, where the
        // host reaches the notebook's tables, and edited as its lines (§7.15, #138).
        const fence = construct.open ? doc.sliceString(construct.open.from, construct.open.to) : '';
        if (host.queryTable && !open && alone(from, to) && /^\s*(`{3,}|~{3,})\s*table\s*$/.test(fence)) {
          block(from, to, 'diagram', `table-block:${source}`, () => createElement(Snippet, { text: source }));
          break;
        }
        // A `contents` block is drawn as the contents it draws on the screen, over the note as it is
        // now, while the author is elsewhere, and edited as its lines (§7.17, #173).
        // A `properties` block is drawn as the entries it draws on the screen while the author is
        // elsewhere, and edited as its lines (§7.18, #172).
        if (/^\s*(`{3,}|~{3,})\s*properties\s*$/.test(fence)) {
          const ordinal = propertiesSeen++;
          if (!open && alone(from, to)) {
            const frontmatter = bodyFrom > 0 ? text.slice(0, bodyFrom) : '';
            block(from, to, 'diagram', `properties:${ordinal}:${source}:${frontmatter}`, () => createElement(PropertiesPreview, { text, ordinal }));
            break;
          }
        }
        if (/^\s*(`{3,}|~{3,})\s*contents\s*$/.test(fence)) {
          const ordinal = contentsSeen++;
          if (!open && alone(from, to)) {
            const body = text.slice(bodyFrom);
            // What it draws depends on the headings, and on the style blocks that number them (#185).
            const styles = styleBlocks.map((each) => text.slice(each.open.from, each.options?.to ?? each.open.to)).join('\n');
            block(from, to, 'diagram', `contents:${ordinal}:${source}:${headingsSignature()}:${styles}`, () => createElement(ContentsPreview, { body, ordinal }));
            break;
          }
        }
        codeLines(construct, out, doc, text);
        // The language, chosen at the block's top right from every grammar Prism carries (#84).
        if (construct.open) {
          const fence = construct.open.from;
          const language = construct.language;
          out.push(
            Decoration.widget({
              widget: new BlockWidget(`language:${fence}:${language ?? ''}`, host, (view) => createElement(LanguageControl, { view, from: fence, language }), false, { inline: true }),
              side: 1,
            }).range(construct.open.to),
          );
        }
        if (diagram) {
          const preview = '```mermaid\n' + construct.code + '\n```';
          after(to, `diagram-preview:${construct.code}`, () => createElement(Snippet, { text: preview }), preview);
        }
        covered.push(lines);
        break;
      }
    }
  }

  for (const construct of constructs) {
    if (BLOCK_KINDS.has(construct.kind) || inCovered(construct.from, construct.to)) continue;
    const { from, to } = construct;
    switch (construct.kind) {
      case 'heading': {
        out.push(line(`cm-ms-heading cm-ms-h${construct.level}`).range(doc.lineAt(from).from));
        const { marker } = construct;
        headingLevels.set(doc.lineAt(from).number, construct.level);
        if (touches(doc.lineAt(from).from, doc.lineAt(from).to)) out.push(syntax.range(marker.from, marker.to));
        else {
          out.push(hide.range(marker.from, marker.to));
          // Its number, as reading draws it, while the author is elsewhere (#174).
          numbers ??= headingNumbers(text, bodyFrom, host.noteStyle.numbering, doc.lineAt(bodyFrom).number);
          const number = numbers.get(doc.lineAt(from).number);
          if (number) out.push(Decoration.widget({ widget: new HeadingNumberWidget(number), side: 1 }).range(marker.to));
        }
        break;
      }
      case 'mark': {
        const content = construct.open.to < construct.close.from;
        if (content) out.push(mark(`cm-ms-${construct.mark}`).range(construct.open.to, construct.close.from));
        if (touches(from, to) || !content) {
          out.push(syntax.range(construct.open.from, construct.open.to));
          out.push(syntax.range(construct.close.from, construct.close.to));
        } else {
          out.push(hide.range(construct.open.from, construct.open.to));
          out.push(hide.range(construct.close.from, construct.close.to));
        }
        break;
      }
      case 'link': {
        const attributes = { 'data-href': construct.url, title: construct.url };
        if (!construct.label) {
          out.push(mark('cm-ms-link', attributes).range(from, to));
          break;
        }
        if (construct.label.from < construct.label.to) out.push(mark('cm-ms-link', attributes).range(construct.label.from, construct.label.to));
        if (touches(from, to)) {
          out.push(syntax.range(from, construct.label.from));
          out.push(syntax.range(construct.label.to, to));
        } else {
          out.push(hide.range(from, construct.label.from));
          out.push(hide.range(construct.label.to, to));
        }
        break;
      }
      case 'wikilink': {
        // A target that writes a parameter leads nowhere until a notebook is created from the model
        // (§7.14): its label is drawn, and there is nothing to follow.
        if (construct.parameter) {
          out.push(mark('cm-ms-wikilink cm-ms-wikilink-parameter', { title: host.strings.parameterLink }).range(construct.label.from, construct.label.to));
          if (touches(from, to)) {
            out.push(syntax.range(from, construct.label.from));
            out.push(syntax.range(construct.label.to, to));
          } else {
            out.push(hide.range(from, construct.label.from));
            out.push(hide.range(construct.label.to, to));
          }
          break;
        }
        // A link reaches notes alone; an embed reaches a note before a file of its name (§5.8).
        const reach = construct.embed ? embedReach(host, construct.target) : null;
        const pending = construct.embed ? reach === 'pending' : host.reaches(construct.target) === 0 && !host.keeps(construct.target);
        if (reach === 'file' && !touches(from, to)) {
          const source = text.slice(from, to);
          out.push(
            Decoration.replace({
              // A kept image is sized from the image itself, as a Markdown one is (#98).
              widget: new BlockWidget(`attachment:${source}`, host, (view) => createElement(ImageBlock, { view, source }, createElement(Snippet, { text: source })), true, { inline: true, source }),
            }).range(from, to),
          );
          break;
        }
        out.push(
          mark(`cm-ms-wikilink${pending ? ' cm-ms-pending' : ''}`, { 'data-target': construct.target, title: construct.target }).range(
            construct.label.from,
            construct.label.to,
          ),
        );
        if (touches(from, to)) {
          out.push(syntax.range(from, construct.label.from));
          out.push(syntax.range(construct.label.to, to));
        } else {
          out.push(hide.range(from, construct.label.from));
          out.push(hide.range(construct.label.to, to));
        }
        break;
      }
      case 'image': {
        if (touches(from, to)) break;
        const source = text.slice(from, to);
        const image = readImage(source);
        // An image the page cannot follow shows its notation, as written.
        if (!image) out.push(mark('cm-ms-raw').range(from, to));
        else {
          // Its size is set from the image itself (#98).
          const draw = (view: EditorView) => createElement(ImageBlock, { view, source }, drawImage(image));
          out.push(
            Decoration.replace({ widget: new BlockWidget(`image:${source}`, host, draw, true, { inline: true, source, kind: 'image', metrics }) }).range(from, to),
          );
        }
        break;
      }
      case 'inlineMath':
        if (touches(from, to)) out.push(mark('cm-ms-math-source').range(from, to));
        else out.push(Decoration.replace({ widget: new MathWidget(construct.tex, false) }).range(from, to));
        break;
      case 'quoteMarker': {
        const depth = (text.slice(from, to).match(/>/g) ?? []).length;
        out.push(line(`cm-ms-quote cm-ms-quote-${Math.min(depth, 3)}`).range(doc.lineAt(from).from));
        if (touches(doc.lineAt(from).from, doc.lineAt(from).to)) out.push(syntax.range(from, to));
        else out.push(hide.range(from, to));
        break;
      }
      case 'listMarker': {
        const markerEnd = to;
        const symbol = text.slice(from, markerEnd).trimEnd();
        const onMarker = touches(from, construct.task ? construct.task.to : markerEnd);
        // A task item shows its box and no bullet, as on the page.
        if (construct.ordered || onMarker) out.push(mark('cm-ms-list-marker').range(from, from + symbol.length));
        else if (construct.task) out.push(hide.range(from, markerEnd));
        else out.push(Decoration.replace({ widget: new BulletWidget() }).range(from, from + symbol.length));
        if (construct.task) {
          if (onMarker) out.push(syntax.range(construct.task.from, construct.task.to));
          else out.push(Decoration.replace({ widget: new TaskWidget(construct.task.checked) }).range(construct.task.from, construct.task.to));
          if (construct.task.checked) {
            const end = doc.lineAt(construct.task.to).to;
            if (end > construct.task.to + 1) out.push(mark('cm-ms-task-done').range(construct.task.to + 1, end));
          }
        }
        break;
      }
      case 'footnoteRef':
        out.push(mark('cm-ms-footnote-ref', { title: construct.label }).range(from, to));
        break;
      case 'footnoteDef':
        out.push(line('cm-ms-footnote-def').range(doc.lineAt(from).from));
        out.push(syntax.range(construct.marker.from, construct.marker.to));
        break;
      case 'comment':
        out.push(mark('cm-ms-comment').range(from, to));
        break;
      case 'blockId':
        out.push(mark('cm-ms-block-id').range(from, to));
        break;
      case 'parameter':
        // A decoration over the characters, which stay text the author edits (§7.14).
        out.push(mark('cm-ms-parameter', { title: host.strings.parameter, 'data-parameter': construct.name }).range(from, to));
        break;
      case 'html':
      case 'definition':
        out.push(mark('cm-ms-raw').range(from, to));
        break;
    }
  }
  out.push(...lineEstimates(state, out, covered, headingLevels, metrics));
  return Decoration.set(out, true);
}

/**
 * A `LineEstimate` for each line CodeMirror would lay out shorter than the page draws it (#94): a
 * heading, a line of code, a line of text that wraps. Its length is what the reader sees of it, the
 * notation the decorations hide taken away; a line a drawn block covers estimates nothing.
 */
function lineEstimates(
  state: EditorState,
  decorations: readonly Range<Decoration>[],
  covered: readonly { from: number; to: number }[],
  headingLevels: ReadonlyMap<number, number>,
  metrics: BlockMetrics,
): Range<Decoration>[] {
  const doc = state.doc;
  const hidden = new Map<number, number>();
  for (const range of decorations) {
    if (range.value !== hide || range.to <= range.from) continue;
    const number = doc.lineAt(range.from).number;
    hidden.set(number, (hidden.get(number) ?? 0) + range.to - range.from);
  }
  const code = new Set<number>();
  for (const construct of state.field(analysisField).constructs) {
    if (construct.kind !== 'code') continue;
    for (let at = doc.lineAt(construct.from).number; at <= doc.lineAt(Math.max(construct.from, construct.to - 1)).number; at++) code.add(at);
  }
  const out: Range<Decoration>[] = [];
  for (let number = 1; number <= doc.lines; number++) {
    const line = doc.line(number);
    if (line.length === 0) continue;
    if (covered.some((each) => line.from >= each.from && line.to <= each.to)) continue;
    const level = headingLevels.get(number);
    const length = line.length - (hidden.get(number) ?? 0);
    const height = lineHeightOf(level !== undefined ? { heading: level } : code.has(number) ? 'code' : 'text', length, metrics);
    // Said of every line, even one text line tall: a line with no decoration is laid out in a gap,
    // which CodeMirror estimates by the length of all its lines together, too tall on a wide column.
    if (height !== null) out.push(Decoration.widget({ widget: new LineEstimate(height), side: -1 }).range(line.from));
  }
  return out;
}

/** A code block's lines, as source: its frame, its fences dimmed, its tokens coloured. */
function codeLines(construct: Extract<Construct, { kind: 'code' }>, out: Range<Decoration>[], doc: EditorState['doc'], text: string): void {
  const first = doc.lineAt(construct.from).number;
  const last = doc.lineAt(construct.to > construct.from && text[construct.to - 1] === '\n' ? construct.to - 1 : construct.to).number;
  for (let at = first; at <= last; at++) {
    const classes = ['cm-ms-code-line', at === first ? 'cm-ms-code-first' : '', at === last ? 'cm-ms-code-last' : ''].filter(Boolean).join(' ');
    out.push(line(classes).range(doc.line(at).from));
  }
  if (construct.open) out.push(syntax.range(construct.open.from, construct.open.to));
  if (construct.close) out.push(syntax.range(construct.close.from, construct.close.to));
  const language = highlightLanguage(construct.language ? `language-${construct.language}` : undefined);
  if (!language || !construct.open) return;
  const start = construct.open.to + 1;
  // Tokens are coloured only where the code is the bytes as written, with no container markers.
  if (text.slice(start, start + construct.code.length) !== construct.code) return;
  let at = start;
  const walk = (node: { type: string; value?: string; children?: unknown[]; properties?: { className?: unknown } }, classes: string[]): void => {
    if (node.type === 'text') {
      const length = node.value?.length ?? 0;
      if (classes.length > 0 && length > 0) out.push(mark(classes.join(' ')).range(at, at + length));
      at += length;
      return;
    }
    const own = node.type === 'element' && Array.isArray(node.properties?.className) ? (node.properties.className as string[]) : [];
    for (const child of node.children ?? []) walk(child as typeof node, own.length > 0 ? [...new Set([...classes, ...own])] : classes);
  };
  walk(highlightTree(construct.code, language) as unknown as Parameters<typeof walk>[0], []);
}

export const decorationsField = StateField.define<DecorationSet>({
  create: build,
  update: (decorations, transaction) =>
    transaction.docChanged ||
    transaction.selection ||
    transaction.effects.some((effect) => effect.is(setFocused) || effect.is(grammarArrived) || effect.is(setBlockMetrics) || effect.is(heightsLearned)) ||
    transaction.startState.facet(editorEnvironment) !== transaction.state.facet(editorEnvironment)
      ? build(transaction.state)
      : decorations,
  provide: (field) => EditorView.decorations.from(field),
});

/**
 * Keeps `focusField` with the focus the page really has. The focus event is the usual way it
 * learns, but an editor focused as it is made — or made twice, as React's strict mode does — can
 * miss it; any update that finds the two apart sets the field right, after the update.
 */
const focusKeeper = ViewPlugin.fromClass(
  class {
    private pending = false;
    update(update: ViewUpdate): void {
      this.check(update.view);
    }
    constructor(view: EditorView) {
      this.check(view);
    }
    check(view: EditorView): void {
      if (this.pending || view.hasFocus === view.state.field(focusField)) return;
      this.pending = true;
      queueMicrotask(() => {
        this.pending = false;
        if (view.hasFocus !== view.state.field(focusField)) view.dispatch({ effects: setFocused.of(view.hasFocus) });
      });
    }
  },
  {
    eventHandlers: {
      // A click on an editor that already holds the focus changes no focus, and the field may be the one behind.
      mousedown(_event, view) {
        setTimeout(() => {
          if (view.hasFocus && !view.state.field(focusField)) view.dispatch({ effects: setFocused.of(true) });
        });
      },
    },
  },
);

/**
 * The arrow keys go into a drawn block rather than over it: a move up or down that would skip a
 * block's lines lands at its edge instead, and the block shows its source.
 */
function enterBlock(forward: boolean) {
  return (view: EditorView): boolean => {
    const range = view.state.selection.main;
    if (!range.empty) return false;
    const moved = view.moveVertically(range, forward);
    let target: number | null = null;
    view.state.field(decorationsField).between(Math.min(range.head, moved.head), Math.max(range.head, moved.head), (from, to, decoration) => {
      if (!decoration.spec.block || !decoration.spec.widget || from === to) return;
      if (forward && from > range.head && from <= moved.head && target === null) target = from;
      if (!forward && to < range.head && to >= moved.head) target = to;
    });
    if (target === null) return false;
    view.dispatch({ selection: EditorSelection.cursor(target), scrollIntoView: true });
    return true;
  };
}

const blockKeys = Prec.high(
  keymap.of([
    { key: 'ArrowDown', run: enterBlock(true) },
    { key: 'ArrowUp', run: enterBlock(false) },
  ]),
);

/** Where the first press of a gesture fell in the note, read before the press moved the caret. */
const firstPress = new WeakMap<EditorView, { at: number; time: number }>();
/** The longest a browser counts two presses as one gesture: Windows' default double-click time. */
const MULTI_CLICK_MS = 500;

/**
 * Selects the word, or the line, a double or a triple click starts on (#114). The first press puts
 * the caret where it fell, which reveals the markers beside it, or hides the ones it left, and moves
 * the rest of the line under the pointer by their width: the second press, read where it lands,
 * would select the marker or the next word. It is read where the first one fell instead.
 */
const multiClick = EditorView.domEventHandlers({
  mousedown(event, view) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
    if (event.detail <= 1) {
      const at = view.posAtCoords({ x: event.clientX, y: event.clientY });
      if (at === null) firstPress.delete(view);
      else firstPress.set(view, { at, time: event.timeStamp });
      return false;
    }
    const first = firstPress.get(view);
    if (!first || event.timeStamp - first.time > MULTI_CLICK_MS * (event.detail - 1)) return false;
    const { state } = view;
    const line = state.doc.lineAt(first.at);
    const range = event.detail === 2 ? (state.wordAt(first.at) ?? EditorSelection.cursor(first.at)) : EditorSelection.range(line.from, line.to);
    event.preventDefault();
    view.dispatch({ selection: EditorSelection.single(range.from, range.to), userEvent: 'select.pointer' });
    return true;
  },
});

/** Follows a link with a modifier held: a wikilink through the host, an address the page follows in a new tab. */
const follow = EditorView.domEventHandlers({
  mousedown(event, view) {
    if (!(event.metaKey || event.ctrlKey)) return false;
    return followLink(event, view);
  },
});

/** Follows the link a press with a modifier fell in, if any: `true` when it did. */
function followLink(event: MouseEvent, view: EditorView): boolean {
  const target = (event.target as HTMLElement).closest<HTMLElement>('[data-target], [data-href]');
  if (!target) return false;
  event.preventDefault();
  followAddress(view, target.dataset['target'], target.dataset['href']);
  return true;
}

/**
 * Follows the link a drawn block stands in, pressed with a modifier: CodeMirror draws no mark around
 * a widget, so the link around an image is found among the marks over its source (#112).
 */
function followLinkAround(event: MouseEvent, view: EditorView, element: HTMLElement): boolean {
  if (followLink(event, view)) return true;
  const widget = drawing.get(element);
  if (!widget) return false;
  const from = view.posAtDOM(element);
  const to = from + widget.source.length;
  const links: { target?: string; href?: string }[] = [];
  view.state.field(decorationsField).between(from, to, (start, end, decoration) => {
    const attributes = decoration.spec.attributes as Record<string, string> | undefined;
    if (!attributes || start > from || end < to) return;
    if (attributes['data-target'] !== undefined || attributes['data-href'] !== undefined) links.push({ target: attributes['data-target'], href: attributes['data-href'] });
  });
  const link = links[0];
  if (!link) return false;
  event.preventDefault();
  followAddress(view, link.target, link.href);
  return true;
}

/** Goes to a wikilink's note through the host, or opens an address the page follows in a new tab. */
function followAddress(view: EditorView, name: string | undefined, href: string | undefined): void {
  const { host } = view.state.facet(editorEnvironment);
  if (name !== undefined) {
    const address = host.resolve(name);
    if (address !== null) host.navigate(address);
    return;
  }
  const address = followable(href ?? '');
  if (address) window.open(address, '_blank', 'noreferrer');
}

/** How long an embed measured ahead of being drawn may take to load before it is let go (#94). */
const PREMEASURE_TIMEOUT = 8000;

/**
 * Draws, out of sight and at the editor's width, every embed of a note whose height is not known
 * yet, and remembers the height it is drawn at, so the page is laid out with it before the author
 * scrolls to it (#94). What an embed draws is a note the host loads, which no estimate can know; it
 * is asked for as the editor opens, and once measured the blocks are made again with the height.
 */
const embedPremeasure = ViewPlugin.define((view) => {
  const asked = new Set<string>();
  const pending = new Set<() => void>();
  const premeasure = (source: string, identity: string, metrics: BlockMetrics) => {
    const { host } = view.state.facet(editorEnvironment);
    const container = document.createElement('div');
    container.className = 'cm-ms-block cm-ms-premeasure';
    container.setAttribute('aria-hidden', 'true');
    container.style.cssText = `position: absolute; top: 0; left: 0; width: ${metrics.width}px; visibility: hidden; pointer-events: none; contain: layout style`;
    // Outside the text, it is given the text's own face and line, which a drawn block inherits.
    const text = getComputedStyle(view.contentDOM);
    container.style.fontFamily = text.fontFamily;
    container.style.fontSize = text.fontSize;
    container.style.lineHeight = text.lineHeight;
    (view.dom.parentElement ?? view.dom).appendChild(container);
    const root = createRoot(container);
    root.render(createElement(HostProvider, { value: host }, createElement(BlockBoundary, { host, source }, createElement(Snippet, { text: source }))));
    let finished = false;
    const finish = (height: number | null) => {
      if (finished) return;
      finished = true;
      pending.delete(stop);
      clearTimeout(timer);
      observer?.disconnect();
      queueMicrotask(() => {
        root.unmount();
        container.remove();
      });
      // Remembered at the width it was drawn at; at another one it says nothing.
      const now = view.state.field(metricsField);
      if (height === null || Math.round(now.width) !== Math.round(metrics.width)) return;
      rememberHeight(identity, now, height);
      view.dispatch({ effects: heightsLearned.of(null) });
    };
    const stop = () => finish(null);
    pending.add(stop);
    // Drawn once the note arrived: no skeleton left, and a frame later, laid out.
    const check = () => {
      if (finished || !container.firstElementChild || container.querySelector('.embed-skeleton')) return;
      requestAnimationFrame(() => {
        if (!finished && !container.querySelector('.embed-skeleton')) finish(container.getBoundingClientRect().height);
      });
    };
    const observer = typeof MutationObserver === 'undefined' ? null : new MutationObserver(check);
    observer?.observe(container, { childList: true, subtree: true });
    const timer = setTimeout(stop, PREMEASURE_TIMEOUT);
  };
  const run = () => {
    const { host } = view.state.facet(editorEnvironment);
    if (!host.loadNote || typeof requestAnimationFrame === 'undefined') return;
    const metrics = view.state.field(metricsField);
    const doc = view.state.doc;
    for (const construct of view.state.field(analysisField).constructs) {
      if (construct.kind !== 'embed' || embedReach(host, construct.target) !== 'note') continue;
      const end = construct.to > construct.from && doc.sliceString(construct.to - 1, construct.to) === '\n' ? construct.to - 1 : construct.to;
      const source = doc.sliceString(doc.lineAt(construct.from).from, doc.lineAt(end).to);
      const identity = `embed\u0000${source}`;
      const key = `${Math.round(metrics.width)}\u0000${identity}`;
      if (asked.has(key) || measuredHeight(identity, metrics) !== undefined) continue;
      asked.add(key);
      premeasure(source, identity, metrics);
    }
  };
  // Not inside the update that made the plugin, where CodeMirror takes no transaction.
  queueMicrotask(run);
  return {
    update: (update: ViewUpdate) => {
      if (update.docChanged || update.startState.field(metricsField) !== update.state.field(metricsField)) queueMicrotask(run);
    },
    destroy: () => {
      for (const stop of [...pending]) stop();
    },
  };
});

/**
 * Fetches the grammar of every code block that names one not registered yet, and has the page
 * drawn again once it arrives, its tokens coloured (#84).
 */
const grammarLoader = ViewPlugin.fromClass(
  class {
    private live = true;
    constructor(readonly view: EditorView) {
      this.check();
    }
    update(update: ViewUpdate): void {
      if (update.docChanged) this.check();
    }
    destroy(): void {
      this.live = false;
    }
    private check(): void {
      for (const construct of this.view.state.field(analysisField).constructs) {
        if (construct.kind !== 'code' || !construct.language) continue;
        const wanted = languageToLoad(`language-${construct.language}`);
        if (!wanted) continue;
        void loadGrammar(wanted).then((loaded) => {
          if (loaded && this.live) this.view.dispatch({ effects: grammarArrived.of(wanted) });
        });
      }
    }
  },
);

/**
 * The live page: the analysis, the decorations over it, and what the focus and a modifier-click do.
 * `metrics` are the editor's text column measured before the editor is made, which the first drawn
 * blocks estimate their height by; without them they assume `DEFAULT_METRICS` until it is measured.
 */
export function livePage(metrics?: BlockMetrics): Extension {
  return [
    analysisField,
    metricsField.init(() => metrics ?? DEFAULT_METRICS),
    metricsWatcher,
    focusField,
    decorationsField,
    EditorView.focusChangeEffect.of((_state, focusing) => setFocused.of(focusing)),
    focusKeeper,
    grammarLoader,
    embedPremeasure,
    blockKeys,
    follow,
    multiClick,
  ];
}
