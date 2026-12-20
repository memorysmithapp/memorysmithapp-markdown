// A link to a dashboard (§5.10, #200): `[[dashboard:Name]]` no note answers names the dashboard of
// that name, held to the conformance suite, and drawn as a navigation to it, or as pending.

import { cases } from '@memorysmithapp/markdown-spec';
import { act } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { dashboardLink, dashboardName } from '../src/dashboard.js';
import { resolveHost } from '../src/host.js';
import { NoteBody } from '../src/index.js';
import { conformanceHost, documents } from './notebook.js';
import { mount, type Mounted } from './render.js';

let mounted: Mounted | null = null;
afterEach(() => {
  mounted?.unmount();
  mounted = null;
});

describe('the conformance suite', () => {
  const linking = cases.filter((testCase) => testCase.notation === 'dashboard-link' && testCase.notebook);

  it('has dashboard links to resolve', () => {
    expect(linking.length).toBeGreaterThan(0);
  });

  for (const testCase of linking) {
    it(testCase.id, () => {
      const host = resolveHost(conformanceHost(testCase.markdown, testCase.notebook!));
      for (const outcome of testCase.resolution ?? []) {
        const dashboard = dashboardLink(host, outcome.target);
        const notes = host.reaches(outcome.target.normalize('NFC'));
        const kind = dashboard ? (dashboard.address === null ? 'pending' : 'dashboard') : notes > 0 ? 'note' : 'pending';
        expect({ target: outcome.target, kind, edges: kind === 'note' ? notes : 0 }).toEqual(outcome);
      }
    });
  }
});

describe('the name a target writes', () => {
  it('is what follows the lower-case prefix, trimmed and in NFC', () => {
    expect(dashboardName('dashboard:Painel da Adega')).toBe('Painel da Adega');
    expect(dashboardName('dashboard:  Painel  ')).toBe('Painel');
    expect(dashboardName('dashboard:Ação'.normalize('NFD'))).toBe('Ação'.normalize('NFC'));
    expect(dashboardName('Dashboard:Painel')).toBeNull();
    expect(dashboardName('dashboard:')).toBeNull();
    expect(dashboardName('Painel')).toBeNull();
  });
});

describe('a link to a dashboard on the page', () => {
  const PAGE = '---\nname: Nota\n---\n# Nota\n\n';
  const dashboardAddress = (name: string): string | null => (name.toLowerCase() === 'painel da adega' ? '/dashboards/adega' : null);

  async function drawn(markdown: string, host = {}): Promise<HTMLElement> {
    mounted = await mount(<NoteBody markdown={PAGE + markdown} actions={false} dashboardAddress={dashboardAddress} {...host} />);
    await act(async () => undefined);
    return mounted.container;
  }

  it('leads to the dashboard, showing its name or the alias', async () => {
    const container = await drawn('See [[dashboard:Painel da Adega]] and [[dashboard:painel da adega|the dashboard]].\n');
    const links = [...container.querySelectorAll('a.wikilink')];
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Painel da Adega', '/dashboards/adega'],
      ['the dashboard', '/dashboards/adega'],
    ]);
  });

  it('is pending, in its own words, when the notebook keeps no dashboard of that name', async () => {
    const container = await drawn('See [[dashboard:Painel da Vinícola]].\n');
    const pending = container.querySelector('.wikilink-pending');
    expect(pending?.textContent).toBe('Painel da Vinícola');
    expect(pending?.getAttribute('title')).toContain('dashboard');
    expect(container.querySelector('a')).toBeNull();
  });

  it('draws an embed of a dashboard as its link, expanding nothing', async () => {
    const container = await drawn('![[dashboard:Painel da Adega]]\n');
    expect(container.querySelector('figure.embed, .skeleton-region')).toBeNull();
    expect(container.querySelector('a.wikilink')?.getAttribute('href')).toBe('/dashboards/adega');
  });

  it('reaches a note of that name first', async () => {
    const host = documents(['---\nname: "dashboard:Painel da Adega"\n---\n# A note\n']);
    const container = await drawn('See [[dashboard:Painel da Adega]].\n', host);
    expect(container.querySelector('a.wikilink')?.getAttribute('href')).toBe('/notes/0');
    expect(container.querySelector('a.wikilink')?.textContent).toBe('dashboard:Painel da Adega');
  });

  it('is an ordinary link where the host keeps no dashboards', async () => {
    mounted = await mount(<NoteBody markdown={`${PAGE}See [[dashboard:Painel da Adega]].\n`} actions={false} />);
    await act(async () => undefined);
    const pending = mounted.container.querySelector('.wikilink-pending');
    expect(pending?.textContent).toBe('dashboard:Painel da Adega');
    expect(pending?.getAttribute('title')).toContain('note');
  });
});
