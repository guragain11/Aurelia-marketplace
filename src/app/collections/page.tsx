import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/ui';
import { Photo } from '@/components/photo';
import { listCollections } from '@/lib/queries';

export const metadata: Metadata = {
  title: 'Jewellery Collections',
  description: 'Curated jewellery collections: Heritage Gold, Everyday Fine, Bridal Edit and Brilliant Diamonds.',
  alternates: { canonical: '/collections' },
};

export const revalidate = 60;

export default async function CollectionsPage() {
  const collections = await listCollections();
  return (
    <>
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Collections' }]} />
      <header className="wrap pb-8"><h1 className="text-4xl sm:text-5xl">Collections</h1></header>
      <div className="wrap grid gap-4 pb-20 md:grid-cols-2">
        {collections.map((c) => (
          <Link key={c.slug} href={`/jewellery?collection=${c.slug}`} className="group relative block aspect-[16/10] overflow-hidden bg-bone">
            <Photo src={c.image} alt={c.name} className="transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
            <div className="absolute bottom-0 p-6 text-white sm:p-8">
              <h2 className="text-3xl sm:text-4xl">{c.name}</h2>
              <p className="mt-1 text-[13px] text-white/85">{c.blurb}</p>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
