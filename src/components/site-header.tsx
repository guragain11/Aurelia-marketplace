'use client';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '@/lib/store';

const nav = [
  { href: '/', label: 'Home' },
  { href: '/jewellery', label: 'Jewellery' },
  { href: '/categories', label: 'Categories' },
  { href: '/shops', label: 'Jewellery Shops' },
  { href: '/collections', label: 'Collections' },
  { href: '/about', label: 'About Us' },
];

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link href="/" aria-label="Aurelia home" className={`font-serif tracking-[0.28em] ${className}`}>
      AURELIA
    </Link>
  );
}

export function SiteHeader() {
  const { cartCount, wishlist } = useStore();
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [q, setQ] = useState('');
  const router = useRouter();
  const path = usePathname();

  useEffect(() => { setOpen(false); setSearching(false); }, [path]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/jewellery?q=${encodeURIComponent(q.trim())}` : '/jewellery');
  };
  const active = (h: string) => (h === '/' ? path === '/' : path.startsWith(h));

  return (
    <>
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur max-xl:bg-ink max-xl:text-white">
      <div className="bg-ink px-4 py-2 text-center text-[10.5px] uppercase tracking-[0.2em] text-white/90 max-xl:bg-gold max-xl:text-ink">
        Insured delivery across Nepal · Hallmarked jewellery from verified shops
      </div>
      <div className="border-b border-ink/10 max-xl:border-white/10">
        <div className="wrap relative flex h-16 items-center justify-between gap-6">
          <button className="-ml-2 p-2 xl:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu size={22} /></button>
          <Logo className="text-xl max-xl:text-gold max-xl:absolute max-xl:left-1/2 max-xl:-translate-x-1/2 sm:text-2xl" />
          <nav className="hidden flex-1 items-center justify-center gap-7 xl:flex" aria-label="Primary">
            {nav.map((n) => (
              <Link key={n.href} href={n.href}
                className={`whitespace-nowrap text-[11px] uppercase tracking-[0.16em] transition-colors hover:text-gold-dark ${active(n.href) ? 'text-gold-dark' : 'text-ink'}`}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center justify-end gap-1 sm:gap-2">
            <button aria-label="Search" className="p-2 hover:text-gold-dark" onClick={() => setSearching((s) => !s)}><Search size={19} /></button>
            <Link href="/account#wishlist" aria-label="Wishlist" className="relative hidden p-2 hover:text-gold-dark sm:block">
              <Heart size={19} />
              {wishlist.length > 0 && <span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] text-white">{wishlist.length}</span>}
            </Link>
            <Link href="/account" aria-label="Account" className="hidden p-2 hover:text-gold-dark sm:block"><User size={19} /></Link>
            <Link href="/cart" aria-label="Cart" className="relative p-2 hover:text-gold-dark">
              <ShoppingBag size={19} />
              {cartCount > 0 && <span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] text-white">{cartCount}</span>}
            </Link>
          </div>
        </div>
        {searching && (
          <form onSubmit={submit} className="border-t border-ink/10 bg-ivory text-ink">
            <div className="wrap flex items-center gap-3 py-3">
              <Search size={18} className="text-muted" />
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search rings, necklaces, shops…"
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted" aria-label="Search jewellery" />
              <button className="btn-dark !py-2">Search</button>
            </div>
          </form>
        )}
      </div>

    </header>

      {open && (
        <div className="fixed inset-0 z-50 xl:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 flex h-full w-[84%] max-w-sm flex-col overflow-y-auto bg-ink p-6 text-white shadow-2xl">
            <div className="mb-8 flex items-center justify-between">
              <Logo className="text-xl text-gold" />
              <button aria-label="Close menu" onClick={() => setOpen(false)} className="p-2 text-white"><X size={22} /></button>
            </div>
            <nav className="flex flex-col">
              {nav.map((n) => (
                <Link key={n.href} href={n.href}
                  className={`border-b border-white/15 py-4 font-serif text-2xl ${active(n.href) ? 'text-gold' : 'text-white'}`}>{n.label}</Link>
              ))}
            </nav>
            <div className="mt-auto grid gap-3 pt-8 text-sm">
              <Link href="/account#wishlist" className="border border-white/40 px-5 py-3 text-center uppercase tracking-widest text-white">Wishlist ({wishlist.length})</Link>
              <Link href="/account" className="border border-white/40 px-5 py-3 text-center uppercase tracking-widest text-white">Account</Link>
              <Link href="/register-shop" className="bg-gold px-5 py-3 text-center uppercase tracking-widest text-ink">Become a partner</Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
