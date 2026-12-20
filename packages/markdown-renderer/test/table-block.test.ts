// @vitest-environment node
// The `table` block (§7.15, #137): the table it references, against the conformance suite, and the
// query language its `where` is written in (§6.9). The notices it raises are `diagnose.test.ts`'s.

import { cases } from '@memorysmithapp/markdown-spec';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { describe, expect, it } from 'vitest';
import { checkTableBlock, fold, isTableBlock, parseQuery, QuerySyntaxError, readTableBlock, tableKey } from '../src/table-block.js';

interface Node {
  type: string;
  lang?: string | null;
  meta?: string | null;
  value?: string;
  children?: Node[];
}

/** The tables a note references, each once, as an Indexer extracts them (§5.9). */
function references(markdown: string): string[] {
  const found = new Map<string, string>();
  const visit = (node: Node): void => {
    if (node.type === 'code' && isTableBlock(node.lang, node.meta)) {
      const table = readTableBlock(node.value ?? '').table;
      if (table !== null && !found.has(tableKey(table))) found.set(tableKey(table), table);
    }
    for (const child of node.children ?? []) visit(child);
  };
  visit(unified().use(remarkParse).parse(markdown) as Node);
  return [...found.values()];
}

describe('the conformance suite', () => {
  const referencing = cases.filter((testCase) => testCase.tables !== undefined);

  it('has table cases to run', () => {
    expect(referencing.length).toBeGreaterThan(0);
  });

  for (const testCase of referencing) {
    it(testCase.id, () => {
      const expected = (testCase.tables ?? []).map(tableKey).sort();
      expect(references(testCase.markdown).map(tableKey).sort()).toEqual(expected);
    });
  }

  for (const testCase of cases.filter((each) => each.notation === 'table-reference' && each.resolution)) {
    it(`${testCase.id}, resolved`, () => {
      const kept = new Set((testCase.notebook?.tables ?? []).map((table) => tableKey(table.name)));
      for (const outcome of testCase.resolution ?? []) {
        expect(kept.has(tableKey(outcome.target)) ? 'table' : 'pending').toBe(outcome.kind);
      }
    });
  }
});

describe('a query', () => {
  it('reads every term as one that must match, and OR as looser than that', () => {
    expect(parseQuery('a b OR c')).toEqual({
      kind: 'or',
      nodes: [
        { kind: 'and', nodes: [{ kind: 'term', field: null, value: 'a' }, { kind: 'term', field: null, value: 'b' }] },
        { kind: 'term', field: null, value: 'c' },
      ],
    });
  });

  it('negates with a dash that starts a term, and keeps one inside a word', () => {
    expect(parseQuery('-rascunho lei-14133')).toEqual({
      kind: 'and',
      nodes: [
        { kind: 'not', node: { kind: 'term', field: null, value: 'rascunho' } },
        { kind: 'term', field: null, value: 'lei-14133' },
      ],
    });
    expect(parseQuery('(-a)')).toEqual({ kind: 'not', node: { kind: 'term', field: null, value: 'a' } });
  });

  it('reads a field, folded, and gives one a phrase as its value', () => {
    expect(parseQuery('Descrição:"Aluguel de Março"')).toEqual({ kind: 'term', field: 'descricao', value: 'aluguel de marco' });
  });

  it('reads a phrase as text, whatever it holds', () => {
    expect(parseQuery('"status:pending"')).toEqual({ kind: 'term', field: null, value: 'status:pending' });
  });

  it('reads a colon at either end of a word as text', () => {
    expect(parseQuery('nota: :')).toEqual({
      kind: 'and',
      nodes: [{ kind: 'term', field: null, value: 'nota:' }, { kind: 'term', field: null, value: ':' }],
    });
  });

  it('reads a comparison and a range, keeping both ends of the range', () => {
    expect(parseQuery('amount:>=100 date:2026-01..2026-03')).toEqual({
      kind: 'and',
      nodes: [
        { kind: 'compare', field: 'amount', op: '>=', value: '100' },
        { kind: 'range', field: 'date', from: '2026-01', to: '2026-03' },
      ],
    });
  });

  it.each(['"open', '(a', 'a)', 'a OR', 'OR a', 'a OR OR b', 'a -', '()', 'x:>=', 'x:..b', 'x:a..', '""', ' ', 'a'.repeat(501)])(
    'refuses %j as a syntax error',
    (query) => {
      expect(() => parseQuery(query)).toThrow(QuerySyntaxError);
    },
  );

  it('folds case and marks, as the search does', () => {
    expect(fold('Vigência AÇÃO')).toBe('vigencia acao');
  });
});

describe('a block', () => {
  it('reads its keys, and the defaults of the ones it leaves out', () => {
    const block = readTableBlock('table: expenses\ncolumns: date, amount\nsort: date desc, amount\n');
    expect(block).toMatchObject({
      table: 'expenses',
      columns: ['date', 'amount'],
      sort: [
        { column: 'date', descending: true },
        { column: 'amount', descending: false },
      ],
      page: 25,
      total: null,
      where: null,
      problems: [],
    });
  });

  it('places each mistake on its line, the opening fence being line 0', () => {
    expect(readTableBlock('colour: red\npage: 0\n').problems).toEqual([
      { code: 'table-unnamed', line: 0 },
      { code: 'table-key-unknown', line: 1, detail: 'colour' },
      { code: 'table-key-invalid', line: 2, detail: '0 is not a whole number from 1 to 100' },
    ]);
  });

  it('reads a label after a column, in double quotes, and a comma inside it as part of it (#196)', () => {
    const block = readTableBlock('table: wines\ncolumns: nome "Vinho", abrir_ate "Abrir até, no máximo", safra\n');
    expect(block.problems).toEqual([]);
    expect(block.columns).toEqual(['nome', 'abrir_ate', 'safra']);
    expect(block.labels).toEqual({ nome: 'Vinho', abrir_ate: 'Abrir até, no máximo' });
  });

  it('refuses a label never closed, an empty one, and words outside the quotes (#196)', () => {
    for (const columns of ['nome "Vinho', 'nome ""', 'nome "Vinho" tinto', 'nome Vinho', '"Vinho"']) {
      const block = readTableBlock(`table: wines\ncolumns: ${columns}\n`);
      expect(block.problems.map((problem) => problem.code), columns).toEqual(['table-key-invalid']);
      expect(block.labels).toEqual({});
    }
  });

  it('reads format as columns each followed by plain, and refuses anything else (#197)', () => {
    expect(readTableBlock('table: wines\nformat: safra plain, codigo plain\n')).toMatchObject({
      formats: [
        { column: 'safra', format: 'plain' },
        { column: 'codigo', format: 'plain' },
      ],
      problems: [],
    });
    for (const format of ['safra', 'safra grouped', 'safra PLAIN', 'safra plain, safra plain', 'safra plain,']) {
      expect(readTableBlock(`table: wines\nformat: ${format}\n`).problems.map((problem) => problem.code), format).toEqual(['table-key-invalid']);
    }
  });

  it('checks a format against the table: a number column, among those drawn (#197)', () => {
    const schema = { name: 'wines', columns: [{ name: 'safra', kind: 'number' as const }, { name: 'nome', kind: 'text' as const }] };
    const check = (source: string) => checkTableBlock(readTableBlock(source), schema).map((problem) => [problem.code, problem.detail]);
    expect(check('table: wines\nformat: safra plain\n')).toEqual([]);
    expect(check('table: wines\ncolumns: safra\nformat: safra plain\n')).toEqual([]);
    expect(check('table: wines\nformat: nome plain\n')).toEqual([['table-key-invalid', 'nome is not a number column']]);
    expect(check('table: wines\ncolumns: nome\nformat: safra plain\n')).toEqual([['table-key-invalid', 'safra is not drawn']]);
    expect(check('table: wines\nformat: vintage plain\n')).toEqual([['table-column-unknown', 'vintage']]);
  });
});
