/**
 * The level an embedded passage's headings are drawn at (`SPEC.md` §7.3, #199): its first heading one
 * level below the heading the embed sits under, level 2 under the note's title when none precedes it,
 * and each heading after it at its distance from the first, none past level 6. The bytes of neither
 * note change: the parsed tree does.
 */

import type { Heading, Nodes, Root } from 'mdast';

/** The level of a heading the embed sits under, and the level 2 an embed takes under the note's title alone. */
export const LEVEL_UNDER_TITLE = 2;

/** The level an embedded passage's first heading takes, below the heading at `above` (0 for the note's title). */
export function embeddedLevel(above: number): number {
  return Math.min(6, Math.max(LEVEL_UNDER_TITLE, above + 1));
}

/** Moves every heading of the tree so the shallowest one sits at `top`, keeping their distances. */
export function remarkHeadingLevel(options: { readonly top: number }) {
  return (tree: Root): void => {
    const headings: Heading[] = [];
    const walk = (node: Nodes): void => {
      if (node.type === 'heading') headings.push(node);
      if ('children' in node) for (const child of node.children) walk(child);
    };
    walk(tree);
    if (headings.length === 0) return;
    const shallowest = Math.min(...headings.map((heading) => heading.depth));
    const shift = options.top - shallowest;
    for (const heading of headings) heading.depth = Math.min(6, Math.max(1, heading.depth + shift)) as Heading['depth'];
  };
}
