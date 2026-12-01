'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { Category } from '@/lib/data';

function Newsletter() {
  const [done, setDone] = useState(false);
  const [email, setEmail] = useState('');
  return (
    <section className="bg-bone">
      <div className="wrap flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center">
        <div>
          <h3 className="text-3xl">Join Our Private List</h3>
          <p className="mt-1 text-sm text-muted">New shops, new collections and gold-rate updates. No spam.</p>
        </div>
        {done ? (
          <p className="text-sm text-gold-dark">Thank you, you are on the list.</p>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); setDone(true); }} className="flex w-full max-w-md">
            <label htmlFor="nl" className="sr-only">Email address</label>
            <input id="nl" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" className="field flex-1" />
            <button className="btn-dark">Subscribe</button>
          </form>
        )}
      </div>
    </section>
  );
}

export function SiteFooter({ categories }: { categories: Category[] }) {
  const col = 'mb-4 text-[11px] uppercase tracking-[0.2em] text-ink';
  const link = 'block py-1 text-[13px] text-muted transition-colors hover:text-gold-dark';
  return (
    <footer>
      <Newsletter />
      <div className="wrap py-14">
        <p className="mb-10 text-center text-[11px] uppercase tracking-[0.3em] text-muted">Timeless jewellery, crafted with integrity</p>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <p className="font-serif text-3xl tracking-[0.28em]">AURELIA</p>
            <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-muted">A marketplace connecting trusted jewellery shops with customers across Nepal.</p>
          </div>
          <div>
            <h4 className={col}>Shop</h4>
            {categories.slice(0, 6).map((c) => <Link key={c.slug} href={`/jewellery/${c.slug}`} className={link}>{c.name}</Link>)}
          </div>
          <div>
            <h4 className={col}>Discover</h4>
            <Link href="/jewellery" className={link}>All Jewellery</Link>
            <Link href="/shops" className={link}>Jewellery Shops</Link>
            <Link href="/collections" className={link}>Collections</Link>
            <Link href="/categories" className={link}>Categories</Link>
          </div>
          <div>
            <h4 className={col}>Sell with us</h4>
            <Link href="/register-shop" className={link}>Register your shop</Link>
            <Link href="/vendor" className={link}>Vendor dashboard</Link>
            <Link href="/about" className={link}>About Aurelia</Link>
          </div>
          <div>
            <h4 className={col}>Customer care</h4>
            <Link href="/account" className={link}>My account</Link>
            <Link href="/cart" className={link}>Cart</Link>
            <Link href="/about#delivery" className={link}>Delivery and returns</Link>
            <Link href="/admin" className={link}>Admin</Link>
          </div>
        </div>
        <div className="mt-12 flex flex-col justify-between gap-2 border-t border-ink/10 pt-6 text-[12px] text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} Aurelia Marketplace. Prices in NPR.</p>
          <p>Sample catalogue · Photography by Unsplash contributors</p>
        </div>
      </div>
    </footer>
  );
}
