import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/ui';
import { Photo } from '@/components/photo';
import { SITE } from '@/lib/data';
import { getHomeContent } from '@/lib/queries';

export const metadata: Metadata = {
  title: 'About Aurelia',
  description: 'Aurelia connects trusted jewellery shops with customers across Nepal through one premium online marketplace.',
  alternates: { canonical: '/about' },
};

export default async function AboutPage() {
  return (
    <>
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'About Us' }]} />
      <section className="wrap grid gap-10 pb-16 md:grid-cols-2 md:items-center">
        <div>
          <p className="eyebrow">Our story</p>
          <h1 className="mt-3 text-4xl sm:text-5xl">One marketplace, many trusted jewellers.</h1>
          <p className="mt-5 text-[15px] leading-relaxed text-muted">
            Aurelia is a marketplace for jewellery shops and the people who love their work. Each shop is reviewed and verified before its products go live, so you can browse collections from across Nepal with confidence and compare prices side by side.
          </p>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">{SITE.tagline}</p>
          <div className="mt-7 flex gap-3"><Link href="/shops" className="btn-dark">Explore shops</Link><Link href="/register-shop" className="btn-line">Become a partner</Link></div>
        </div>
        <div className="relative aspect-[4/3] bg-bone"><Photo src={(await getHomeContent()).partnerImage} alt="Gold rings on a presentation box" /></div>
      </section>
      <section id="delivery" className="bg-ivory py-16">
        <div className="wrap grid gap-8 md:grid-cols-3">
          {[
            ['Verified shops', 'Business registration and PAN/VAT details are reviewed by our team before a shop is approved.'],
            ['Insured delivery', 'Each shop dispatches its own orders with insured delivery. Multi-shop carts ship as separate parcels.'],
            ['Exchange & care', 'Most pieces can be exchanged within 7 days when unworn. Shop-specific policies are shown on every storefront.'],
          ].map(([t, d]) => (
            <div key={t}><h2 className="text-2xl">{t}</h2><p className="mt-2 text-[14px] leading-relaxed text-muted">{d}</p></div>
          ))}
        </div>
      </section>
    </>
  );
}
