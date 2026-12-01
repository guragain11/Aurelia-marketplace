import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/ui';
import { Photo } from '@/components/photo';
import { listCategories, listProducts } from '@/lib/queries';

export const revalidate = 60;


export const metadata: Metadata = {
  title: 'Jewellery Categories',
  description: 'Gold rings, diamond rings, engagement and wedding rings, necklaces, earrings, bracelets, bangles, pendants, chains, bridal and silver jewellery.',
  alternates: { canonical: '/categories' },
};

export default async function CategoriesPage() {
  const [categories, products] = await Promise.all([listCategories(), listProducts()]);
  return (
    <>
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Categories' }]} />
      <header className="wrap pb-8"><h1 className="text-4xl sm:text-5xl">Jewellery Categories</h1></header>
      <div className="wrap grid gap-4 pb-20 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <Link key={c.slug} href={`/jewellery/${c.slug}`} className="group">
            <div className="relative aspect-[4/3] overflow-hidden bg-bone"><Photo src={c.image} alt={c.name} className="transition-transform duration-700 group-hover:scale-105" /></div>
            <div className="flex items-baseline justify-between pt-3">
              <h2 className="text-2xl">{c.name}</h2>
              <span className="text-[12px] text-muted">{products.filter((p) => p.category === c.slug).length} pieces</span>
            </div>
            <p className="text-[13px] text-muted">{c.blurb}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
