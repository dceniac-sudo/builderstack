'use client';

import type { ReactNode, RefObject } from 'react';
import Link from './SiteLink';
import { ArrowRight, ArrowUpRight, ChevronUp, Search } from 'lucide-react';
import { OssLogo, type OssProjectView } from '@/components/OssParts';
import { localePath, useI18n } from '@/lib/i18n';
import styles from './Home.module.css';

const featured = [
  { id: 'supabase', category: ['Database', '数据库'], license: 'Apache 2.0', guide: ['Self-host vs Pro', '自建与 Pro 对比'] },
  { id: 'n8n', category: ['Automation', '自动化'], license: 'SUL 1.0', guide: ['Hosting costs', '托管成本'],
    href: '/guides/self-hosting-n8n-vps-ram-benchmark/#monthly-budget' },
  { id: 'livekit', category: ['Voice & video', '实时音视频'], license: 'Apache 2.0', guide: ['Cost calculator', '成本计算器'] },
];

function featuredProjects(projects: OssProjectView[]) {
  return featured.flatMap((info) => {
    const project = projects.find((p) => p.id === info.id);
    return project ? [{ ...info, project }] : [];
  });
}

interface IntroProps {
  title: string;
  sub: string;
  categoryCount: number;
  projects: OssProjectView[];
  searchRef: RefObject<HTMLInputElement | null>;
  query: string;
  onSearch: (value: string) => void;
}

export function HomeHero({ title, sub, categoryCount, projects, searchRef, query, onSearch }: IntroProps) {
  const { lang } = useI18n();
  const zh = lang === 'zh';
  const prompt = zh
    ? `搜索 ${projects.length} 个项目或 ${categoryCount} 个分类`
    : `Search ${projects.length} projects or ${categoryCount} categories`;
  return (
    <section className={styles.hero} aria-labelledby="home-title" data-searching={!!query.trim()}>
      <div className={`bs-shell ${styles.intro}`}>
        <div className={styles.copy}>
          <h1 id="home-title" className={styles.headline}>{title}</h1>
          <p>{sub}</p>
          <search>
            <label className={styles.search}>
              <Search size={23} strokeWidth={1.7} aria-hidden />
              <input type="search" id="oss-directory-search" ref={searchRef}
                aria-label={prompt} placeholder={prompt} name="q" value={query}
                aria-keyshortcuts="Control+k Meta+k" aria-controls="projects"
                onChange={(e) => onSearch(e.currentTarget.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && query.trim() && !e.nativeEvent.isComposing) {
                    document.getElementById('projects')?.focus();
                  }
                }}
              />
              {!query && <kbd aria-hidden>⌘ K</kbd>}
            </label>
          </search>
          <div className={styles.popular}>
            <span>{zh ? '热门项目' : 'Popular'}</span>
            {featuredProjects(projects).map(({ project }) => (
              <Link className="bs-link" key={project.id} href={project.href}>{project.name}</Link>
            ))}
          </div>
        </div>
        <img alt="" width="1327" height="1185" fetchPriority="high" className={styles.illustration}
          src="/oss/stack-layers.webp" />
      </div>
    </section>
  );
}

type DirectoryProps = {
  projects: OssProjectView[];
  children: ReactNode;
};

export function HomeDirectory({ projects, children }: DirectoryProps) {
  const { lang } = useI18n();
  const zh = lang === 'zh';
  const index = zh ? 1 : 0;
  return (
    <section id="projects" tabIndex={-1} className={`bs-shell ${styles.directory}`} aria-labelledby="project-heading">
      <details className="group peer">
        <summary className={`${styles.sectionHead} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
          <h2 className="bs-title" id="project-heading">{zh ? '项目目录' : 'Project directory'}</h2>
          <span className="inline-flex items-center gap-1.5 group-open:hidden">
            {zh ? `查看全部 ${projects.length} 个项目` : `View all ${projects.length} projects`} <ArrowRight size={21} aria-hidden />
          </span>
          <span className="hidden items-center gap-1.5 group-open:inline-flex">
            {zh ? '收起目录' : 'Show featured'} <ChevronUp size={20} aria-hidden />
          </span>
        </summary>
        {children}
      </details>
      <div className="peer-open:hidden">
        <table className={styles.projectTable} aria-labelledby="project-heading">
          <thead>
            <tr>
              <th scope="col">{zh ? '项目' : 'Project'}</th>
              <th scope="col">{zh ? '分类' : 'Category'}</th>
              <th scope="col">{zh ? '许可证' : 'License'}</th>
              <th scope="col">{zh ? '成本指南' : 'Cost guide'}</th>
            </tr>
          </thead>
          <tbody>
            {featuredProjects(projects).map(({ project, category, license, guide, href }) => (
              <tr key={project.id}>
                <th scope="row">
                  <Link className={styles.projectName} href={project.href}>
                    <OssLogo project={project} size={43} />{project.name}
                  </Link>
                </th>
                <td><Link href={project.useHref}>{category[index]}</Link></td>
                <td>{license}</td>
                <td>
                  <Link className="bs-link" href={href ? localePath(lang, href) : project.href + '#calculator'}>
                    {guide[index]} <ArrowUpRight size={18} aria-hidden />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
