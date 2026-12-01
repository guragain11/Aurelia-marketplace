import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs, JsonLd } from '@/components/ui';
import { Catalogue } from '@/components/catalogue';
import { SITE } from '@/lib/data';
import { listCategories, listProducts } from '@/lib/queries';

export const revalidate = 60;


type Props = { params: Promise<{ category: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const c = (await listCategories()).find((x) => x.slug === category);
  if (!c) return {};
  return {
    title: `${c.name} — Shop ${c.name} from Verified Jewellers`,
    description: `${c.blurb} Compare ${c.name.toLowerCase()} from trusted jewellery shops in Nepal.`,
    alternates: { canonical: `/jewellery/${c.slug}` },
    openGraph: { title: `${c.name} | Aurelia`, description: c.blurb, images: [c.image] },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const categories = await listCategories();
  const c = categories.find((x) => x.slug === category);
  if (!c) notFound();
  const list = await listProducts({ category: { slug: c.slug } });

  return (
    <>
      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'ItemList', name: c.name,
        itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE.url}/products/${p.slug}` })),
      }} />
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Jewellery', href: '/jewellery' }, { name: c.name }]} />
      <header className="wrap pb-8">
        <h1 className="text-4xl sm:text-5xl">{c.name}</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">{c.blurb}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {categories.map((x) => (
            <Link key={x.slug} href={`/jewellery/${x.slug}`} className={`chip ${x.slug === c.slug ? 'chip-on' : ''}`}>{x.name}</Link>
          ))}
        </div>
      </header>
      <Catalogue products={list} categories={categories} initialCategory={c.slug} lockCategory emptyHint="No shops have listed this category yet." />
    </>
  );
}
