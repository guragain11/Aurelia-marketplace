import Link from 'next/link';
import { ArrowRight, BadgeCheck, Gem, ShieldCheck, Truck } from 'lucide-react';
import { Photo } from '@/components/photo';
import { Reveal } from '@/components/reveal';
import { ProductCard } from '@/components/product-card';
import { ShopCard } from '@/components/shop-card';
import { SectionHead, Stars } from '@/components/ui';
import { type Product } from '@/lib/data';
import { getHomeContent, listCategories, listCollections, listProducts, listShops } from '@/lib/queries';

export const revalidate = 60;

function Row({ items }: { items: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-4 lg:grid-cols-4">
      {items.map((p) => <ProductCard key={p.slug} p={p} />)}
    </div>
  );
}

export default async function Home() {
  const [products, shops, categories, collections, home] = await Promise.all([listProducts(), listShops(), listCategories(), listCollections(), getHomeContent()]);
  const pick = (f: (p: Product) => boolean, n = 4) => products.filter(f).slice(0, n);
  const trending = [...products].sort((a, b) => b.popularity - a.popularity).slice(0, 8);
  const arrivals = [...products].sort((a, b) => b.order - a.order).slice(0, 4);
  const best = [...products].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 4);
  const gold = pick((p) => p.material === 'Gold' && p.purity === '22K');
  const diamond = pick((p) => /diamond/i.test(p.stone) && p.category !== 'bridal-jewellery');
  const bridal = pick((p) => p.collection === 'Bridal Edit');

  return (
    <>
      {/* Hero */}
      <section className="wrap pt-4 sm:pt-6">
        <div className="relative min-h-[520px] overflow-hidden bg-bone sm:min-h-[600px] lg:min-h-[640px]">
          <Photo src={home.heroImage} alt="Woman wearing layered gold necklaces" priority sizes="100vw" className="object-[50%_30%]" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/70 via-ink/35 to-transparent sm:from-ink/65" />
          <div className="relative flex h-full min-h-[520px] flex-col justify-end p-6 sm:min-h-[600px] sm:p-12 lg:min-h-[640px] lg:p-16">
            <Reveal>
              <p className="eyebrow !text-gold-light">The Aurelia jewellery marketplace</p>
              <h1 className="mt-4 max-w-2xl text-4xl leading-[1.05] text-white sm:text-6xl lg:text-7xl">Discover Jewellery That Defines Your Style.</h1>
              <p className="mt-5 max-w-xl text-[14px] leading-relaxed text-white/85 sm:text-[15px]">
                Explore beautiful jewellery collections from trusted jewellery shops. Discover timeless designs, compare collections and find the perfect jewellery for every occasion.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/jewellery" className="btn-light">Explore Jewellery</Link>
                <Link href="/shops" className="btn border border-white/70 text-white hover:bg-white hover:text-ink">Explore Jewellery Shops</Link>
              </div>
            </Reveal>
          </div>
        </div>
        <ul className="grid gap-px bg-bone text-[12px] sm:grid-cols-2 lg:grid-cols-4">
          {[
            [BadgeCheck, 'Verified jewellery shops'],
            [ShieldCheck, 'Hallmarked & certified pieces'],
            [Truck, 'Insured delivery across Nepal'],
            [Gem, 'Easy exchange & lifetime care'],
          ].map(([Icon, t], i) => {
            const I = Icon as typeof BadgeCheck;
            return <li key={i} className="flex items-center justify-center gap-2.5 bg-bone px-4 py-4 text-ink/85"><I size={16} className="text-gold-dark" aria-hidden /> {t as string}</li>;
          })}
        </ul>
      </section>

      {/* Categories */}
      <section className="wrap py-20">
        <Reveal><SectionHead eyebrow="Browse" title="Jewellery Categories" href="/categories" cta="All categories" /></Reveal>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
          {categories.map((c, i) => (
            <Reveal key={c.slug} delay={(i % 4) * 0.05}>
              <Link href={`/jewellery/${c.slug}`} className="group relative block aspect-[4/5] overflow-hidden bg-bone">
                <Photo src={c.image} alt={`${c.name} collection`} sizes="(max-width:640px) 50vw, 25vw" className="transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <h3 className="text-xl sm:text-2xl">{c.name}</h3>
                  <p className="mt-0.5 flex items-center gap-1 text-[10.5px] uppercase tracking-[0.18em] opacity-90">Shop now <ArrowRight size={12} className="transition-transform group-hover:translate-x-1" /></p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Featured shops */}
      <section className="bg-ivory py-20">
        <div className="wrap">
          <Reveal><SectionHead eyebrow="Trusted partners" title="Featured Jewellery Shops" href="/shops" cta="All shops" /></Reveal>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {shops.filter((s) => s.verified).slice(0, 3).map((s, i) => <Reveal key={s.slug} delay={i * 0.08}><ShopCard s={s} /></Reveal>)}
          </div>
        </div>
      </section>

      {/* Trending */}
      <section className="wrap py-20">
        <Reveal><SectionHead eyebrow="Right now" title="Trending Jewellery" href="/jewellery" /></Reveal>
        <Row items={trending} />
      </section>

      {/* Collections */}
      <section className="wrap pb-20">
        <Reveal><SectionHead eyebrow="Curated" title="Trending Collections" href="/collections" cta="All collections" /></Reveal>
        <div className="grid gap-4 md:grid-cols-2">
          {collections.map((c, i) => (
            <Reveal key={c.slug} delay={i * 0.06}>
              <Link href={`/jewellery?collection=${c.slug}`} className="group relative block aspect-[16/10] overflow-hidden bg-bone">
                <Photo src={c.image} alt={c.name} className="transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
                <div className="absolute bottom-0 p-6 text-white sm:p-8">
                  <h3 className="text-3xl sm:text-4xl">{c.name}</h3>
                  <p className="mt-1 text-[13px] text-white/85">{c.blurb}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="wrap pb-20"><Reveal><SectionHead eyebrow="Just in" title="New Arrivals" href="/jewellery?sort=newest" /></Reveal><Row items={arrivals} /></section>
      <section className="bg-ivory py-20"><div className="wrap"><Reveal><SectionHead eyebrow="Loved by customers" title="Best Sellers" href="/jewellery" /></Reveal><Row items={best} /></div></section>
      <section className="wrap py-20"><Reveal><SectionHead eyebrow="22K hallmarked" title="Gold Jewellery" href="/jewellery?q=gold" /></Reveal><Row items={gold} /></section>
      <section className="wrap pb-20"><Reveal><SectionHead eyebrow="Certified stones" title="Diamond Jewellery" href="/jewellery/diamond-rings" /></Reveal><Row items={diamond} /></section>
      <section className="wrap pb-20"><Reveal><SectionHead eyebrow="Wedding season" title="Bridal Collections" href="/jewellery/bridal-jewellery" /></Reveal><Row items={bridal} /></section>

      {/* Reviews */}
      <section className="bg-bone py-20">
        <div className="wrap">
          <Reveal><SectionHead eyebrow="Kind words" title="Customer Reviews" /></Reveal>
          <div className="grid gap-5 md:grid-cols-3">
            {home.reviews.map((r, i) => (
              <Reveal key={i} delay={i * 0.08}>
                <figure className="h-full bg-white p-7">
                  <Stars value={r.rating} />
                  <blockquote className="mt-4 font-serif text-xl leading-snug">“{r.text}”</blockquote>
                  <figcaption className="mt-5 text-[12px] text-muted">{r.name} · {r.shop} · {r.date}</figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Partner */}
      <section className="wrap py-20">
        <div className="grid overflow-hidden bg-ink md:grid-cols-2">
          <div className="relative min-h-[280px]"><Photo src={home.partnerImage} alt="Gold rings on a presentation box" /></div>
          <div className="flex flex-col justify-center p-8 text-white sm:p-14">
            <p className="eyebrow !text-gold-light">For jewellers</p>
            <h2 className="mt-3 text-4xl">Become a Jewellery Partner</h2>
            <p className="mt-4 max-w-md text-[14px] leading-relaxed text-white/80">
              Open your own storefront on Aurelia. List your collections, manage orders and reach customers across Nepal. Shops are reviewed and verified before going live.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/register-shop" className="btn-gold">Register your shop</Link>
              <Link href="/vendor" className="btn border border-white/40 text-white hover:bg-white hover:text-ink">Vendor dashboard</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
