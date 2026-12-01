import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/ui';
import { ShopDirectory } from '@/components/shop-directory';
import { listCategories, listShops } from '@/lib/queries';

export const revalidate = 60;


export const metadata: Metadata = {
  title: 'Jewellery Shops in Nepal',
  description: 'Discover verified jewellery shops. Search by name, location, category and rating, and explore each shop’s collections.',
  alternates: { canonical: '/shops' },
};

export default async function ShopsPage() {
  const [shops, categories] = await Promise.all([listShops(), listCategories()]);
  return (
    <>
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Jewellery Shops' }]} />
      <header className="wrap pb-8">
        <h1 className="text-4xl sm:text-5xl">Jewellery Shops</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">Every shop is reviewed by our team. Open a storefront to see its collections, policies and reviews.</p>
      </header>
      <ShopDirectory shops={shops} categories={categories} />
    </>
  );
}
