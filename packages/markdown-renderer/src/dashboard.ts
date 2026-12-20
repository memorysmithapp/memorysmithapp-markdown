/**
 * Links to a dashboard (`SPEC.md` §5.10, #200): `[[dashboard:Name]]` names the dashboard whose name
 * follows the prefix, once no note answers the whole target, by name or by alias. The note comes
 * first, so a note named `dashboard:Name` is reached as before; the dashboard is what a target
 * neither answered names, in a namespace of its own, compared by the host after NFC with case folded.
 *
 * This module decides only what the target names. Where the dashboard is, or that there is none, is
 * the host's answer, through `dashboardAddress`.
 */

/** The prefix, lower case and English in every notebook (§5.10). */
export const DASHBOARD_PREFIX = 'dashboard:';

/**
 * The dashboard name a wikilink target writes, trimmed and in NFC, or `null` when it writes none:
 * a target without the prefix, or with nothing after it.
 */
export function dashboardName(target: string): string | null {
  if (!target.startsWith(DASHBOARD_PREFIX)) return null;
  const name = target.slice(DASHBOARD_PREFIX.length).trim().normalize('NFC');
  return name === '' ? null : name;
}

/** What a wikilink that names a dashboard leads to: the dashboard's name, and its address, or `null` when it is pending. */
export interface DashboardLink {
  readonly kind: 'dashboard';
  readonly name: string;
  readonly address: string | null;
}

/**
 * The dashboard a target names, when it names one (§5.10): the host says which dashboards the
 * notebook keeps, and no note answers the target. `null` leaves it an ordinary link.
 */
export function dashboardLink(
  host: { readonly reaches: (name: string) => number; readonly dashboardAddress: ((name: string) => string | null) | null },
  target: string,
): DashboardLink | null {
  if (!host.dashboardAddress) return null;
  const name = dashboardName(target);
  if (name === null || host.reaches(target.normalize('NFC')) > 0) return null;
  return { kind: 'dashboard', name, address: host.dashboardAddress(name) };
}

/** The address of a link to a dashboard the notebook does not keep (§5.10): drawn as pending, with its own words. */
export const PENDING_DASHBOARD = 'pending-dashboard:';

/** Where a link leads as an address of the page: a note's, a dashboard's, or a pending dashboard's own marker (§5.10). */
export function addressOf(target: string | null | DashboardLink): string | null {
  if (target === null || typeof target === 'string') return target;
  return target.address ?? `${PENDING_DASHBOARD}${encodeURIComponent(target.name)}`;
}

/** Whether an embed of that target is a dashboard's, which expands nothing and is drawn as its link (§5.10). */
export function embedsDashboard(host: Parameters<typeof dashboardLink>[0]): (target: string) => boolean {
  return (target) => dashboardLink(host, target) !== null;
}
