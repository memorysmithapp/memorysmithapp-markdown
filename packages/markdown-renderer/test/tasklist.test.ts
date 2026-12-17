import { describe, expect, it } from 'vitest';
import { ordinalAt, taskBoxes, taskCheckedAt, toggleTaskAt } from '../src/tasklist.js';

const list = [
  '# Roteiro',
  '',
  '- [ ] Ler a norma',
  '- [x] Resumir',
  '- [ ] Ligar aos conceitos',
].join('\n');

describe('finding the boxes', () => {
  it('finds one per task item, and none in a plain list', () => {
    expect(taskBoxes(list)).toHaveLength(3);
    expect(taskBoxes('- just an item\n- another')).toHaveLength(0);
  });

  it('accepts the three bullet markers and ordered items', () => {
    expect(taskBoxes('- [ ] a\n* [ ] b\n+ [ ] c\n1. [ ] d\n2) [ ] e')).toHaveLength(5);
  });

  it('ignores a task item inside a fenced block', () => {
    // The failure this prevents is the worst one available: the index shifts
    // and the click lands on another item, silently.
    const withFence = ['```markdown', '- [ ] an example', '```', '', '- [ ] the real one'].join(
      '\n',
    );

    expect(taskBoxes(withFence)).toHaveLength(1);
    expect(toggleTaskAt(withFence, 0)).toContain('- [x] the real one');
    expect(toggleTaskAt(withFence, 0)).toContain('- [ ] an example');
  });

  it('ignores a task item after an inner fence closes inside a longer one', () => {
    const nested = [
      '````markdown',
      '```',
      'code',
      '```',
      '- [ ] still an example',
      '````',
      '',
      '- [ ] the real one',
    ].join('\n');

    expect(taskBoxes(nested)).toHaveLength(1);
    expect(toggleTaskAt(nested, 0)).toContain('- [x] the real one');
  });
});

describe('a box inside a comment', () => {
  it('is no box, so the boxes after it keep their ordinals', () => {
    // A comment is never drawn (§7.6); counting its box on the side the host writes and not on the
    // side the page draws would tick the next box instead.
    const commented = ['- [ ] first', '%%', '- [ ] a draft step', '%%', '- [ ] second'].join('\n');
    expect(taskBoxes(commented)).toHaveLength(2);
    expect(toggleTaskAt(commented, 1)).toContain('- [x] second');
    expect(toggleTaskAt(commented, 1)).toContain('- [ ] a draft step');
  });
});

describe('a box inside a block quote, which is where a callout keeps its checklist', () => {
  const quoted = ['- [ ] before', '', '> [!todo] Pending', '> - [ ] inside', '> > - [x] deeper', '', '- [ ] after'].join('\n');

  it('is a box of its own, counted in its place', () => {
    expect(taskBoxes(quoted)).toHaveLength(4);
    expect(toggleTaskAt(quoted, 1)).toBe(quoted.replace('> - [ ] inside', '> - [x] inside'));
    expect(toggleTaskAt(quoted, 2)).toBe(quoted.replace('> > - [x] deeper', '> > - [ ] deeper'));
    expect(toggleTaskAt(quoted, 3)).toBe(quoted.replace('- [ ] after', '- [x] after'));
  });

  it('is looked for in time linear in the line, however deep the quote', () => {
    const quotes = '> '.repeat(5000);
    const started = performance.now();

    expect(taskBoxes(`${quotes}x\n${quotes}- [ ] deep`)).toHaveLength(1);
    expect(performance.now() - started).toBeLessThan(500);
  });
});

describe('toggling one box', () => {
  it('changes exactly one character, and nothing else', () => {
    const after = toggleTaskAt(list, 0) ?? '';

    expect(after).toBe(list.replace('- [ ] Ler a norma', '- [x] Ler a norma'));
    expect(after.length).toBe(list.length);
  });

  it('unchecks with a space, and checks with a lowercase x', () => {
    expect(toggleTaskAt(list, 1)).toContain('- [ ] Resumir');
    expect(toggleTaskAt('- [X] Feito', 0)).toBe('- [ ] Feito');
    expect(toggleTaskAt('- [ ] Feito', 0)).toBe('- [x] Feito');
  });

  it('leaves the frontmatter and the spacing untouched', () => {
    const document = ['---', 'maturity: seed', 'tags: [a, b]', '---', '', '- [ ] Um item', ''].join(
      '\n',
    );
    const after = toggleTaskAt(document, 0) ?? '';

    expect(after.startsWith('---\nmaturity: seed\ntags: [a, b]\n---\n\n')).toBe(true);
    expect(after.endsWith('\n')).toBe(true);
  });

  it('answers null when the item is not there, instead of writing the wrong one', () => {
    expect(toggleTaskAt(list, 9)).toBeNull();
  });
});

describe('mapping a rendered box back to its item', () => {
  it('counts the items that start before it', () => {
    const boxes = taskBoxes(list);

    expect(ordinalAt(list, boxes[0] ?? 0)).toBe(0);
    expect(ordinalAt(list, boxes[2] ?? 0)).toBe(2);
  });

  it('reads the current state of an item', () => {
    expect(taskCheckedAt(list, 0)).toBe(false);
    expect(taskCheckedAt(list, 1)).toBe(true);
  });
});
