export const dynamic = 'force-dynamic';
import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/data';
import { listCategories, listProducts, listShops } from '@/lib/queries';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products, shops] = await Promise.all([listCategories(), listProducts(), listShops()]);
  const now = new Date();
  const fixed = ['', '/jewellery', '/categories', '/shops', '/collections', '/about', '/register-shop'];
  return [
    ...fixed.map((p) => ({ url: SITE.url + p, lastModified: now, priority: p === '' ? 1 : 0.8 })),
    ...categories.map((c) => ({ url: `${SITE.url}/jewellery/${c.slug}`, lastModified: now, priority: 0.8 })),
    ...shops.map((s) => ({ url: `${SITE.url}/shops/${s.slug}`, lastModified: now, priority: 0.7 })),
    ...products.map((p) => ({ url: `${SITE.url}/products/${p.slug}`, lastModified: now, priority: 0.6 })),
  ];
}
