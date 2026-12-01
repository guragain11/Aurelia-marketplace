import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/ui';
import { Catalogue, type Sort } from '@/components/catalogue';
import { listCategories, listCollections, listProducts } from '@/lib/queries';

export const revalidate = 60;


export const metadata: Metadata = {
  title: 'Jewellery — Gold, Diamond, Silver & Bridal',
  description: 'Browse jewellery from verified shops across Nepal. Filter by category, shop, material, gold purity, price, weight, stone and location.',
  alternates: { canonical: '/jewellery' },
};

export default async function JewelleryPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const [products, categories, collections] = await Promise.all([listProducts(), listCategories(), listCollections()]);
  const col = collections.find((c) => c.slug === sp.collection);
  const list = col ? products.filter((p) => p.collection === col.name || (col.slug === 'brilliant' && /diamond/i.test(p.stone)) || (col.slug === 'bridal' && p.collection === 'Bridal Edit')) : products;
  const sort = (['popularity', 'newest', 'price-asc', 'price-desc', 'rating'].includes(sp.sort ?? '') ? sp.sort : 'popularity') as Sort;

  return (
    <>
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Jewellery' }]} />
      <header className="wrap pb-8">
        <h1 className="text-4xl sm:text-5xl">{col ? col.name : 'All Jewellery'}</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">{col ? col.blurb : 'Rings, necklaces, earrings and more from verified jewellery shops.'}</p>
      </header>
      <Catalogue products={list} categories={categories} initialQuery={sp.q ?? ''} initialSort={sort} />
    </>
  );
}
