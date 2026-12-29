import type { MetadataRoute } from 'next';
import { getSiteUrl, PUBLIC_ROUTES } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();

  return PUBLIC_ROUTES.map((route) => ({
    url: route === '/' ? `${baseUrl}/` : `${baseUrl}${route}`,
    changeFrequency: route === '/' || route === '/collections' ? 'weekly' : 'monthly',
    priority: route === '/' ? 1 : route === '/collections' || route === '/quote' ? 0.9 : 0.7,
  }));
}
