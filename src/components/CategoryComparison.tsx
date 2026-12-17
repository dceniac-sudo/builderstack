'use client';

import Link from './SiteLink';
import { ArrowRight, BookOpen } from 'lucide-react';
import type { CategoryMatrixView } from '@/data/category-matrices';
import { localePath, useI18n } from '@/lib/i18n';
import { Dot } from './OssParts';
import { Badge } from './ui/badge';
import review from './Review.module.css';
import styles from './Library.module.css';

export function CategoryComparison({ matrix }: { matrix: CategoryMatrixView }) {
  const { lang, t } = useI18n();
  const links = [
    ...(matrix.compareHref ? [{ href: matrix.compareHref, label: matrix.compareLabel ?? t.categoryMatrix.compareLink }] : []),
    ...(matrix.extraCompares ?? []),
  ];
  return (
    <section id="category-comparison" className={styles.section} aria-labelledby="cat-matrix-heading">
      <h2 id="cat-matrix-heading" className={review.heading}>{matrix.heading}</h2>
      {links.length > 0 && (
        <div className={styles.inlineLinks}>
          {links.map(link => (
            <Link key={link.href} href={localePath(lang, link.href)} className="bs-link">
              {link.label} <ArrowRight size={16} aria-hidden />
            </Link>
          ))}
        </div>
      )}
      <div className={styles.tableFrame}>
        <table>
          <caption className="sr-only">{matrix.heading}</caption>
          <thead>
            <tr>{matrix.columns.map(col => <th scope="col" key={col}>{col}</th>)}</tr>
          </thead>
          <tbody>
            {matrix.rows.map(row => (
              <tr key={row.id}>
                <th scope="row">
                  <Link className={styles.projectName} href={row.href}>
                    <Dot verdict={row.verdict} />{row.name}
                  </Link>
                  {row.microBadge && <Badge variant={row.microBadge.tone}>{row.microBadge.text}</Badge>}
                </th>
                <td data-label={matrix.columns[1]}><b>{row.license}</b><small>{row.licenseNote}</small></td>
                <td data-label={matrix.columns[2]}>{row.minStack}</td>
                <td data-label={matrix.columns[3]}>{row.freeCeiling}</td>
                <td data-label={matrix.columns[4]}><b>{row.paidFloor}</b></td>
                <td data-label={matrix.columns[5]}>{row.bestFor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {matrix.guideHref && matrix.guideLabel && (
        <Link className="bs-link mt-3" href={localePath(lang, matrix.guideHref)}>
          <BookOpen size={17} aria-hidden /> {matrix.guideLabel} <ArrowRight size={16} aria-hidden />
        </Link>
      )}
    </section>
  );
}
