import { guideSummaries, guidesForProject } from '@/data/guides';
import { OSS_INDUSTRIES, OSS_PROJECTS, OSS_USES, ossProjectsOfIndustry, ossProjectsOfUse } from '@/data/oss';
import { ossVsPairsForProject, ossVsSummaries } from '@/data/oss-vs';
import type { OssProject } from '@/types/oss';

// /about/ is the only hand-written page without an underlying dataset date.
// Bump this when AboutPage.tsx (methodology, channels, disclosure) changes.
const ABOUT_UPDATED_AT = '2026-12-17';

function latest(dates: (string | undefined)[]): string | undefined {
  return dates.filter((d): d is string => Boolean(d)).sort().pop();
}

// Keep sitemap and server-rendered page metadata on the same content clock.
// A translation can change without a new product verification or an English revision.
const revisedZhDirectories = new Set([
  '/oss/lms/', '/oss/coding/', '/oss/store/', '/oss/headless/', '/oss/pos/',
  '/oss/ordering/', '/oss/live-chat/', '/oss/help-desk/', '/oss/erp/', '/oss/avatars/',
  '/for/education/', '/for/ecommerce/', '/for/restaurant/',
]);

function pageDates() {
  const guides = guideSummaries('en');
  const vsPairs = ossVsSummaries('en');

  // Calculator revisions can change the page without re-verifying the entire project.
  const projectUpdatedAt = (p: OssProject): string =>
    latest([
      p.checkedAt,
      p.id === 'livekit' || p.id === 'supabase' ? '2026-12-16' : undefined,
      ['chatwoot', 'windmill', 'directus'].includes(p.id) ? '2026-12-25' : undefined,
      ...ossVsPairsForProject(p.id, 'en').map((v) => v.checkedAt),
      ...guidesForProject(p.id, 'en').map((g) => g.updatedAt),
    ]) ?? p.checkedAt;

  const guidesUpdatedAt = latest(guides.map((g) => g.updatedAt));
  const vsUpdatedAt = latest(vsPairs.map((v) => v.checkedAt));
  const projectsUpdatedAt = latest(OSS_PROJECTS.map((p) => projectUpdatedAt(p)));
  const siteUpdatedAt = latest([guidesUpdatedAt, vsUpdatedAt, projectsUpdatedAt]);

  const enRoutes: Array<[string, string | undefined]> = [
    ['/', siteUpdatedAt],
    ['/about/', ABOUT_UPDATED_AT],
    ['/guides/', guidesUpdatedAt],
    ...guides.map((g): [string, string | undefined] => [g.href, g.updatedAt]),
    ['/oss/', projectsUpdatedAt],
    ['/oss/vs/', vsUpdatedAt],
    ...vsPairs.map((v): [string, string | undefined] => [`/oss/vs/${v.slug}/`, v.checkedAt]),
    ...OSS_USES.filter((u) => ossProjectsOfUse(u.id).length > 0).map((u): [string, string | undefined] => [
      `/oss/${u.id}/`,
      latest([
        ...ossProjectsOfUse(u.id).map((p) => projectUpdatedAt(p)),
        ...vsPairs.filter((v) => v.categoryId === u.id).map((v) => v.checkedAt),
      ]),
    ]),
    ...OSS_INDUSTRIES.filter((i) => ossProjectsOfIndustry(i.id).length > 0).map((i): [string, string | undefined] => [
      `/for/${i.id}/`,
      latest(ossProjectsOfIndustry(i.id).map((p) => projectUpdatedAt(p))),
    ]),
    ...OSS_PROJECTS.map((p): [string, string | undefined] => [`/oss/${p.id}/`, projectUpdatedAt(p)]),
  ];

  const dates = new Map<string, string>();
  for (const [path, date] of enRoutes) {
    const modified = date ?? siteUpdatedAt;
    if (!modified) throw new Error('Missing change date for ' + path);
    dates.set(path, modified);
    const translated = revisedZhDirectories.has(path) && modified < '2026-12-14' ? '2026-12-14' : modified;
    dates.set('/zh' + path, translated);
  }
  return dates;
}

export const indexedPageDates: ReadonlyMap<string, string> = pageDates();
