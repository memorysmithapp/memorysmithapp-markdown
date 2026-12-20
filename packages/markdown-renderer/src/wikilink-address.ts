import type { ResolvedHost } from './host.js';
import { CHOICE_SCHEME } from './LinkChoice.js';
import { dashboardLink, type DashboardLink } from './dashboard.js';

export { addressOf } from './dashboard.js';

/**
 * Where a wikilink goes: the note when exactly one answers it, and the choice
 * otherwise — several notes, or none, which is pending and still asks — when
 * the host can say which notes a target may lead to. With no such host, a
 * target no single note answers is pending.
 */
export function wikilinkAddress(host: ResolvedHost, name: string): string | null | DashboardLink {
  const address = host.resolve(name);
  if (address !== null) return address;
  // No note answers it: a `dashboard:` target names a dashboard, where the host keeps them (§5.10).
  const dashboard = dashboardLink(host, name);
  if (dashboard) return dashboard;
  return host.choose ? `${CHOICE_SCHEME}${encodeURIComponent(name)}` : null;
}
