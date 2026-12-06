import type { MetadataRoute } from 'next';
import { guideSummaries, guidesForProject } from '@/data/guides';
import { OSS_INDUSTRIES, OSS_PROJECTS, OSS_USES, ossProjectsOfIndustry, ossProjectsOfUse } from '@/data/oss';
import { ossVsPairsForProject, ossVsSummaries } from '@/data/oss-vs';
import type { OssProject } from '@/types/oss';

export const dynamic = 'force-static';

const SITE = 'https://dceniac.com';

// /about/ is the only hand-written page without an underlying dataset date.
// Bump this when AboutPage.tsx (methodology, channels, disclosure) changes.
const ABOUT_UPDATED_AT = '2026-12-05';

function latest(dates: (string | undefined)[]): string | undefined {
  return dates.filter((d): d is string => Boolean(d)).sort().pop();
}

// 站点地图，构建时生成 /sitemap.xml，给搜索引擎看全站有哪些页面。
// 只列线上真有内容的页面：还没有项目的用途和行业不列，草稿不列。
// 2026-12-02：根据 GSC 实测（/zh/ 贡献 6/9 点击），放开英文与 /zh/ 中文页面同时收录进站点地图。
// lastModified 全部由数据推导（项目 checkedAt、对比页 checkedAt、指南 updatedAt），不再手写日期。
export default function sitemap(): MetadataRoute.Sitemap {
  const guides = guideSummaries('en');
  const vsPairs = ossVsSummaries('en');

  // A project page renders its own facts plus its linked comparison and related guides,
  // so its last meaningful change is the latest of those three dates.
  const projectUpdatedAt = (p: OssProject): string =>
    latest([
      p.checkedAt,
      ...ossVsPairsForProject(p.id, 'en').map((v) => v.checkedAt),
      ...guidesForProject(p.id, 'en').map((g) => g.updatedAt),
    ]) ?? p.checkedAt;

  const guidesUpdatedAt = latest(guides.map((g) => g.updatedAt));
  const vsUpdatedAt = latest(vsPairs.map((v) => v.checkedAt));
  const projectsUpdatedAt = latest(OSS_PROJECTS.map((p) => p.checkedAt));
  const siteUpdatedAt = latest([guidesUpdatedAt, vsUpdatedAt, projectsUpdatedAt]);

  const page = (path: string, lastModified: string | undefined) => ({
    url: `${SITE}${path}`,
    lastModified: lastModified ?? siteUpdatedAt,
  });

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
        ...ossProjectsOfUse(u.id).map((p) => p.checkedAt),
        ...vsPairs.filter((v) => v.categoryId === u.id).map((v) => v.checkedAt),
      ]),
    ]),
    ...OSS_INDUSTRIES.filter((i) => ossProjectsOfIndustry(i.id).length > 0).map((i): [string, string | undefined] => [
      `/for/${i.id}/`,
      latest(ossProjectsOfIndustry(i.id).map((p) => p.checkedAt)),
    ]),
    ...OSS_PROJECTS.map((p): [string, string | undefined] => [`/oss/${p.id}/`, projectUpdatedAt(p)]),
  ];

  return [
    ...enRoutes.map(([p, lm]) => page(p, lm)),
    ...enRoutes.map(([p, lm]) => page(`/zh${p}`, lm)),
  ];
}
