/**
 * The rehype plugin that typesets the formulas `remark-math` marks, with the KaTeX the host
 * installed: the peer dependency, `katex ^0.18.5`.
 *
 * It does what `rehype-katex` 7.0.1 does (MIT, © Titus Wormer and Junyang Chen), which the renderer
 * used until it held typesetting to a KaTeX of its own range: `rehype-katex` imports `katex ^0.16`,
 * so the formulas of a note were typeset by a copy the host never chose, below the fixes of 0.18,
 * while the stylesheet came from the host's. Same elements, same order of attempts, same markup on
 * failure, so a note draws as it did.
 *
 * A formula KaTeX cannot typeset is typeset again leniently, where KaTeX draws its source in its
 * error colour; if even that throws, its source is drawn as text in a `katex-error` span (§7.8).
 * `trust` is never granted: `\href`, `\url`, `\includegraphics` and the `\html…` commands stay
 * refused, as KaTeX's default has it.
 */

import { fromHtmlIsomorphic } from 'hast-util-from-html-isomorphic';
import { toText } from 'hast-util-to-text';
import type { Element, ElementContent, Root } from 'hast';
import katex from 'katex';
import { SKIP, visitParents } from 'unist-util-visit-parents';

export function rehypeMath() {
  return (tree: Root): undefined => {
    visitParents(tree, 'element', (element, parents) => {
      const classes = Array.isArray(element.properties.className) ? element.properties.className : [];
      // ```math gives `language-math`; `remark-math` gives `math-display` for `$$` and `math-inline` for `$`.
      const languageMath = classes.includes('language-math');
      const mathDisplay = classes.includes('math-display');
      if (!languageMath && !mathDisplay && !classes.includes('math-inline')) return;

      let parent = parents[parents.length - 1];
      let scope: Element = element;
      let displayMode = mathDisplay;
      // A ```math block replaces its `<pre>`, and is display math.
      if (element.tagName === 'code' && languageMath && parent?.type === 'element' && parent.tagName === 'pre') {
        scope = parent;
        parent = parents[parents.length - 2];
        displayMode = true;
      }
      if (!parent) return;

      const value = toText(scope, { whitespace: 'pre' });
      let result: ElementContent[] | string;
      try {
        result = katex.renderToString(value, { displayMode, throwOnError: true });
      } catch (error) {
        try {
          result = katex.renderToString(value, { displayMode, strict: 'ignore', throwOnError: false });
        } catch {
          result = [
            {
              type: 'element',
              tagName: 'span',
              properties: { className: ['katex-error'], style: 'color:#cc0000', title: String(error) },
              children: [{ type: 'text', value }],
            },
          ];
        }
      }
      if (typeof result === 'string') result = fromHtmlIsomorphic(result, { fragment: true }).children as ElementContent[];

      parent.children.splice(parent.children.indexOf(scope), 1, ...result);
      return SKIP;
    });
  };
}
