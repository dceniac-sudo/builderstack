'use client';

import Link from './SiteLink';
import { ArrowDown, ArrowRight, ChevronRight, Columns2, List } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { Button } from './ui/button';
import { Dot, OssLogo, ROW_FACTS, type OssCategoryView, type OssProjectView } from './OssParts';
import { LibraryIntro } from './LibraryLayout';
import review from './Review.module.css';
import styles from './Library.module.css';

interface DirectoryIntroProps {
  topic: OssCategoryView;
  parent: { label: string; href: string };
  projects: OssProjectView[];
  uses: OssCategoryView[];
  onPick: (id: string) => void;
  industry: boolean;
  hasMatrix: boolean;
}

export function DirectoryIntro({ topic, parent, projects, uses, onPick, industry, hasMatrix }: DirectoryIntroProps) {
  const { lang, t } = useI18n();
  const o = t.oss;
  const zh = lang === 'zh';
  const single = projects.length === 1 ? projects[0] : null;
  const jump = (id: string) => {
    onPick(id);
    const list = document.getElementById('project-list');
    list?.focus({ preventScroll: true });
    list?.scrollIntoView({ block: 'start' });
  };

  const panel = industry && uses.length > 1 ? (
    <>
      <h2>{zh ? '按需求查看' : 'Choose a use case'}</h2>
      <ul className={styles.rows}>
        {uses.map((use) => {
          const matches = projects.filter(p => p.use === use.id);
          return (
            <li key={use.id}>
              <button type="button" onClick={() => jump(use.id)}>
                <OssLogo project={matches[0]} size={32} lazy={false} />
                <span>{use.label}</span>
                <small>{o.projectCount(matches.length)}</small>
                <ChevronRight size={17} aria-hidden />
              </button>
            </li>
          );
        })}
      </ul>
    </>
  ) : single ? (
    <>
      <h2><Link href={single.href} className={styles.single}>
        <OssLogo project={single} size={38} lazy={false} />{single.name}<ArrowRight size={18} aria-hidden />
      </Link></h2>
      <dl className={styles.facts}>
        {ROW_FACTS.map(key => (
          <div key={key}>
            <dt>{o.cols[key]}</dt>
            <dd><Dot verdict={single.facts[key].verdict} />
              {single.facts[key].short ?? o.short[key][single.facts[key].verdict]}
            </dd>
          </div>
        ))}
      </dl>
    </>
  ) : (
    <>
      <h2>{zh ? '商用许可' : 'Commercial use'}</h2>
      <ul className={styles.rows}>
        {projects.map(p => (
          <li key={p.id}>
            <Link href={p.href}>
              <OssLogo project={p} size={34} lazy={false} />
              <span>{p.name}</span>
              <strong><Dot verdict={p.facts.commercial.verdict} />
                {p.facts.commercial.short ?? o.short.commercial[p.facts.commercial.verdict]}
              </strong>
              <ChevronRight size={17} aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );

  return (
    <LibraryIntro parents={[parent]} current={topic.label}
      title={topic.title} description={topic.description} aside={panel}>
      <div className={review.actions}>
        {single ? (
          <Button asChild size="lg">
            <Link href={single.href}>{zh ? '了解 ' + single.name : 'Explore ' + single.name} <ArrowRight size={17} aria-hidden /></Link>
          </Button>
        ) : hasMatrix ? (
          <Button asChild size="lg">
            <a href="#category-comparison"><Columns2 size={18} aria-hidden />
              {zh ? `对比 ${projects.length} 个项目` : `Compare ${projects.length} projects`} <ArrowDown size={17} aria-hidden />
            </a>
          </Button>
        ) : (
          <Button asChild size="lg">
            <a href="#project-list" onClick={() => onPick('all')}><List size={18} aria-hidden />
              {zh ? `查看 ${projects.length} 个项目` : `Browse ${projects.length} projects`} <ArrowDown size={17} aria-hidden />
            </a>
          </Button>
        )}
        {single?.compareHref && single.compareLabel ? (
          <Button variant="outline" size="lg" asChild>
            <Link href={single.compareHref}>{single.compareLabel} <ArrowRight size={17} aria-hidden /></Link>
          </Button>
        ) : hasMatrix || single ? (
          <Button variant="outline" size="lg" asChild>
            <a href="#project-list" onClick={() => onPick('all')}>{zh ? '项目详情' : 'Project details'} <ArrowDown size={17} aria-hidden /></a>
          </Button>
        ) : (
          <Link className="bs-link" href={parent.href}>{zh ? '全部分类' : 'All categories'} <ArrowRight size={16} aria-hidden /></Link>
        )}
      </div>
    </LibraryIntro>
  );
}
