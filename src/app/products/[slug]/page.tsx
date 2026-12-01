import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs, JsonLd, Stars } from '@/components/ui';
import { ProductView } from '@/components/product-view';
import { ProductCard } from '@/components/product-card';
import { npr, SITE } from '@/lib/data';
import { getProduct, getShop, listProducts } from '@/lib/queries';

export const revalidate = 60;


type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  return {
    title: `${p.name} — ${p.purity} ${p.material}`,
    description: `${p.name}: ${p.purity} ${p.material.toLowerCase()}, ${p.weight} g, from ${p.shopName}. ${p.description}`,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { title: p.name, description: p.description, images: [p.images[0]] },
  };
}

export default async function ProductPage({ params }: Props) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const [shop, sameCat, sameShop] = await Promise.all([getShop(p.shop), listProducts({ category: { slug: p.category } }), listProducts({ shop: { slug: p.shop } })]);
  if (!shop) notFound();
  const cat = { slug: p.category, name: p.categoryName ?? p.category };
  const related = sameCat.filter((x) => x.slug !== p.slug).slice(0, 4);
  const more = sameShop.filter((x) => x.slug !== p.slug && !related.some((r) => r.slug === x.slug)).slice(0, 4);

  return (
    <>
      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'Product', name: p.name, image: p.images, description: p.description,
        material: `${p.purity} ${p.material}`, weight: { '@type': 'QuantitativeValue', value: p.weight, unitCode: 'GRM' },
        brand: { '@type': 'Brand', name: shop.name },
        aggregateRating: { '@type': 'AggregateRating', ratingValue: p.rating, reviewCount: p.reviewCount },
        offers: {
          '@type': 'Offer', priceCurrency: 'NPR', price: p.price, url: `${SITE.url}/products/${p.slug}`,
          availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          seller: { '@type': 'Organization', name: shop.name },
        },
      }} />
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Jewellery', href: '/jewellery' }, { name: cat.name, href: `/jewellery/${cat.slug}` }, { name: p.name }]} />
      <ProductView p={p} shop={shop} />

      <section className="bg-ivory py-14">
        <div className="wrap grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-3xl">Details</h2>
            <dl className="mt-5 divide-y divide-ink/10 text-[14px]">
              {[['Material', p.material], ['Purity', p.purity], ['Weight', `${p.weight} g`], ['Stone', p.stone], ['Collection', p.collection], ['Category', cat.name], ['Price', npr(p.price)]].map(([k, v]) => (
                <div key={k} className="flex justify-between py-2.5"><dt className="text-muted">{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </div>
          <div>
            <h2 className="text-3xl">Customer reviews</h2>
            <div className="mt-5"><Stars value={p.rating} count={p.reviewCount} size={16} /></div>
            <div className="mt-5 space-y-4">
              {shop.reviews.map((r, i) => (
                <figure key={i} className="bg-white p-5">
                  <div className="flex items-center justify-between"><figcaption className="text-sm font-medium">{r.name}</figcaption><span className="text-[12px] text-muted">{r.date}</span></div>
                  <blockquote className="mt-2 text-[14px] leading-relaxed text-muted">{r.text}</blockquote>
                </figure>
              ))}
            </div>
            <p className="mt-3 text-[12px] text-muted">Reviews shown are from this shop’s verified customers.</p>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="wrap py-16"><h2 className="mb-8 text-3xl">Related products</h2>
          <div className="grid grid-cols-2 gap-x-3 gap-y-9 lg:grid-cols-4">{related.map((x) => <ProductCard key={x.slug} p={x} />)}</div></section>
      )}
      {more.length > 0 && (
        <section className="wrap pb-20"><h2 className="mb-8 text-3xl">More from {shop.name}</h2>
          <div className="grid grid-cols-2 gap-x-3 gap-y-9 lg:grid-cols-4">{more.map((x) => <ProductCard key={x.slug} p={x} />)}</div></section>
      )}
    </>
  );
}
