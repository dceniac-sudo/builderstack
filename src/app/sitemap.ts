import type { MetadataRoute } from 'next';
import { indexedPageDates } from '@/lib/page-dates';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return Array.from(indexedPageDates, ([path, lastModified]) => ({
    url: 'https://dceniac.com' + path,
    lastModified,
  }));
}
