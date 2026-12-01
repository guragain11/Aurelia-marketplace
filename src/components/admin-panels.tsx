'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Table } from '@/components/dashboard';
import { npr } from '@/lib/data';
import type { AApp, ABranch, AOrder, AProduct, AShop, ATax } from '@/lib/admin-queries';
import type { HomeContent, HomeReview } from '@/lib/queries';

/** One place for every admin write: sends JSON, shows a message, refreshes the server data. */
export function useApi() {
  const router = useRouter();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  async function call(method: string, url: string, body?: unknown, okText = 'Saved.') {
    setBusy(true); setMsg(null);
    try {
      const r = await fetch(url, { method, headers: { 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (r.status === 401) { window.location.href = '/login'; return null; }
      if (!r.ok) { setMsg({ ok: false, text: j.error ?? 'Something went wrong.' }); return null; }
      setMsg({ ok: true, text: okText });
      router.refresh();
      return j;
    } finally { setBusy(false); }
  }
  return { call, msg, busy, setMsg };
}
export const Msg = ({ m }: { m: { ok: boolean; text: string } | null }) =>
  m ? <p role="status" className={`mb-4 text-[13px] ${m.ok ? 'text-green-700' : 'text-red-700'}`}>{m.text}</p> : null;

const Field = ({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) =>
  <div className={wide ? 'sm:col-span-2' : ''}><label className="label">{label}</label>{children}</div>;
const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean);

// ---------- Products ----------
const MATERIALS = ['Gold', 'Rose Gold', 'Silver', 'Platinum', 'Pearl'];

function ProductForm({ p, shops, branches, categories, collections, onDone }: { p?: AProduct; shops: AShop[]; branches: ABranch[]; categories: ATax[]; collections: ATax[]; onDone: () => void }) {
  const { call, msg, busy } = useApi();
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const g = (k: string) => String(f.get(k) ?? '').trim();
    const body = {
      name: g('name'), categorySlug: g('category'), ...(p ? {} : { shopId: g('shop') || undefined }), description: g('description'), branchId: g('branch') || null,
      price: Math.round(Number(g('price'))), compareAt: g('compareAt') ? Math.round(Number(g('compareAt'))) : null,
      material: g('material'), purity: g('purity'), weightGrams: Number(g('weight')), stone: g('stone') || null,
      sizes: g('sizes').split(',').map((x) => x.trim()).filter(Boolean), stock: Math.round(Number(g('stock'))),
      collection: g('collection') || null, images: lines(g('images')), badge: g('badge') || null, published: f.get('published') === 'on',
    };
    const r = await call(p ? 'PATCH' : 'POST', p ? `/api/admin/products/${p.id}` : '/api/admin/products', body, p ? 'Product updated.' : 'Product added.');
    if (r) onDone();
  }
  return (
    <form onSubmit={submit} className="grid gap-4 border border-ink/10 p-5 sm:grid-cols-2">
      <Msg m={msg} />
      <Field label="Name" wide><input name="name" required defaultValue={p?.name} className="field" /></Field>
      {!p && shops.length > 1 && <Field label="Shop"><select name="shop" className="field">{shops.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>}
      {branches.length > 0 && <Field label="Branch"><select name="branch" defaultValue={p?.branchId ?? ''} className="field"><option value="">All branches</option>{branches.filter((b) => !p || b.shopId === p.shopId).map((b) => <option key={b.id} value={b.id}>{b.name} - {b.city}</option>)}</select></Field>}
      <Field label="Category"><select name="category" defaultValue={p?.categorySlug} className="field">{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></Field>
      <Field label="Price (Rs.)"><input name="price" type="number" min={0} required defaultValue={p?.price} className="field" /></Field>
      <Field label="Original price (Rs., optional)"><input name="compareAt" type="number" min={0} defaultValue={p?.compareAt ?? ''} className="field" /></Field>
      <Field label="Material"><select name="material" defaultValue={p?.material ?? 'Gold'} className="field">{MATERIALS.map((m) => <option key={m}>{m}</option>)}</select></Field>
      <Field label="Purity (e.g. 22K, 925)"><input name="purity" required defaultValue={p?.purity} className="field" /></Field>
      <Field label="Weight (grams)"><input name="weight" type="number" step="0.01" min={0} required defaultValue={p?.weightGrams} className="field" /></Field>
      <Field label="Stone"><input name="stone" defaultValue={p?.stone} placeholder="None" className="field" /></Field>
      <Field label="Stock"><input name="stock" type="number" min={0} required defaultValue={p?.stock ?? 1} className="field" /></Field>
      <Field label="Sizes (comma separated)"><input name="sizes" defaultValue={p?.sizes.join(', ')} placeholder="6, 7, 8" className="field" /></Field>
      <Field label="Collection"><input name="collection" list="collection-names" defaultValue={p?.collection} className="field" /><datalist id="collection-names">{collections.map((c) => <option key={c.id} value={c.name} />)}</datalist></Field>
      <Field label="Badge (optional)"><input name="badge" defaultValue={p?.badge} placeholder="New, Bestseller" className="field" /></Field>
      <Field label="Image links (one per line)" wide><textarea name="images" rows={3} defaultValue={p?.images.join('\n')} className="field" /></Field>
      <Field label="Description" wide><textarea name="description" rows={4} required defaultValue={p?.description} className="field" /></Field>
      <label className="flex items-center gap-2 text-sm sm:col-span-2"><input name="published" type="checkbox" defaultChecked={p?.published ?? true} /> Visible on the storefront</label>
      <div className="flex gap-3 sm:col-span-2"><button className="btn-dark" disabled={busy}>{p ? 'Save changes' : 'Add product'}</button><button type="button" className="btn-line" onClick={onDone}>Cancel</button></div>
    </form>
  );
}

export function ProductsPanel({ products, shops, branches = [], categories, collections, showShop }: { products: AProduct[]; shops: AShop[]; branches?: ABranch[]; categories: ATax[]; collections: ATax[]; showShop: boolean }) {
  const { call, msg } = useApi();
  const [editing, setEditing] = useState<AProduct | 'new' | null>(null);
  const [q, setQ] = useState('');
  if (editing) return <ProductForm p={editing === 'new' ? undefined : editing} shops={shops} branches={branches} categories={categories} collections={collections} onDone={() => setEditing(null)} />;
  const list = products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <Msg m={msg} />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <button className="btn-dark !py-2" onClick={() => setEditing('new')}>Add product</button>
        <input className="field max-w-xs" placeholder="Search products…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
      </div>
      <Table head={['Product', ...(showShop ? ['Shop'] : []), ...(branches.length ? ['Branch'] : []), 'Category', 'Price', 'Stock', 'Status', '']}
        rows={list.map((p) => [p.name, ...(showShop ? [p.shopName] : []), ...(branches.length ? [p.branchName || 'All'] : []), p.categoryName, npr(p.price), p.stock, p.published ? 'Live' : 'Hidden',
          <span key={p.id} className="flex gap-2 whitespace-nowrap">
            <button className="btn-line !px-3 !py-1.5" onClick={() => setEditing(p)}>Edit</button>
            <button className="btn-line !px-3 !py-1.5" onClick={() => call('PATCH', `/api/admin/products/${p.id}`, { published: !p.published }, p.published ? 'Hidden from the storefront.' : 'Now live.')}>{p.published ? 'Hide' : 'Show'}</button>
            <button className="btn-line !px-3 !py-1.5" onClick={() => confirm(`Delete “${p.name}”? Products that were ordered are only hidden.`) && call('DELETE', `/api/admin/products/${p.id}`, undefined, 'Product removed.')}>Delete</button>
          </span>])} />
      {!list.length && <p className="py-6 text-center text-muted">No products yet.</p>}
    </div>
  );
}

// ---------- Inventory (quick stock / price edits) ----------
export function InventoryPanel({ products }: { products: AProduct[] }) {
  const { call, msg } = useApi();
  const [edits, setEdits] = useState<Record<string, { stock?: string; price?: string }>>({});
  const set = (id: string, k: 'stock' | 'price', v: string) => setEdits((e) => ({ ...e, [id]: { ...e[id], [k]: v } }));
  const save = async (p: AProduct) => {
    const e = edits[p.id] ?? {};
    const body: Record<string, number> = {};
    if (e.stock !== undefined && e.stock !== '') body.stock = Math.round(Number(e.stock));
    if (e.price !== undefined && e.price !== '') body.price = Math.round(Number(e.price));
    if (await call('PATCH', `/api/admin/products/${p.id}`, body, `${p.name} updated.`)) setEdits((x) => { const { [p.id]: _, ...rest } = x; return rest; });
  };
  return (
    <div><Msg m={msg} />
      <Table head={['Product', 'Stock', 'Price (Rs.)', '']} rows={products.map((p) => [p.name,
        <input key="s" type="number" min={0} className="field !w-24 !py-1.5" aria-label={`Stock for ${p.name}`} value={edits[p.id]?.stock ?? p.stock} onChange={(e) => set(p.id, 'stock', e.target.value)} />,
        <input key="p" type="number" min={0} className="field !w-32 !py-1.5" aria-label={`Price for ${p.name}`} value={edits[p.id]?.price ?? p.price} onChange={(e) => set(p.id, 'price', e.target.value)} />,
        edits[p.id] ? <button key="b" className="btn-dark !px-3 !py-1.5" onClick={() => save(p)}>Save</button> : <span key="b" className={p.stock <= 5 ? 'text-red-700' : 'text-muted'}>{p.stock <= 5 ? 'Low stock' : ''}</span>])} />
    </div>
  );
}

// ---------- Orders ----------
const STATUSES = ['PENDING', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'];
export function OrdersPanel({ orders }: { orders: AOrder[] }) {
  const { call, msg } = useApi();
  if (!orders.length) return <p className="py-6 text-center text-muted">No orders yet.</p>;
  return (
    <div><Msg m={msg} />
      <Table head={['Order', 'Customer', 'Items', 'Total', 'Status']} rows={orders.map((o) => [
        <span key="n"><strong>{o.number}</strong><br /><span className="text-muted">{new Date(o.date).toLocaleDateString()}</span></span>,
        <span key="c">{o.customer}<br /><span className="text-muted">{o.phone} · {o.city}</span></span>,
        <span key="i">{o.items.map((i, k) => <span key={k} className="block">{i.qty}× {i.name}<span className="text-muted"> · {i.shopName}{i.branchName ? ` (${i.branchName})` : ''}</span></span>)}</span>,
        npr(o.total),
        <select key="s" className="field !py-1.5" aria-label={`Status of ${o.number}`} value={o.status} onChange={(e) => call('PATCH', `/api/admin/orders/${o.id}`, { status: e.target.value }, 'Order status updated.')}>
          {STATUSES.map((s) => <option key={s} value={s}>{s[0] + s.slice(1).toLowerCase()}</option>)}</select>])} />
    </div>
  );
}

// ---------- Branches ----------
export function BranchesPanel({ shopId, branches }: { shopId: string; branches: ABranch[] }) {
  const { call, msg, busy } = useApi();
  const [editing, setEditing] = useState<ABranch | 'new' | null>(null);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget); const g = (k: string) => String(f.get(k) ?? '').trim();
    const body = { name: g('name'), address: g('address'), city: g('city'), phone: g('phone') || null };
    const r = editing === 'new' ? await call('POST', '/api/admin/branches', { ...body, shopId }, 'Branch added.') : await call('PATCH', `/api/admin/branches/${(editing as ABranch).id}`, body, 'Branch updated.');
    if (r) setEditing(null);
  }
  if (editing) {
    const b = editing === 'new' ? undefined : editing;
    return (
      <form onSubmit={submit} className="grid gap-4 border border-ink/10 p-5 sm:grid-cols-2">
        <Msg m={msg} />
        <Field label="Branch name"><input name="name" required defaultValue={b?.name} placeholder="e.g. New Road branch" className="field" /></Field>
        <Field label="Phone"><input name="phone" defaultValue={b?.phone} className="field" /></Field>
        <Field label="Address" wide><input name="address" required defaultValue={b?.address} className="field" /></Field>
        <Field label="City"><input name="city" required defaultValue={b?.city} className="field" /></Field>
        <div className="flex gap-3 sm:col-span-2"><button className="btn-dark" disabled={busy}>{b ? 'Save changes' : 'Add branch'}</button><button type="button" className="btn-line" onClick={() => setEditing(null)}>Cancel</button></div>
      </form>
    );
  }
  return (
    <div><Msg m={msg} />
      <button className="btn-dark mb-4 !py-2" onClick={() => setEditing('new')}>Add branch</button>
      {branches.length
        ? <Table head={['Branch', 'Address', 'Phone', '']} rows={branches.map((b) => [b.name, `${b.address}, ${b.city}`, b.phone || '-',
            <span key={b.id} className="flex gap-2 whitespace-nowrap">
              <button className="btn-line !px-3 !py-1.5" onClick={() => setEditing(b)}>Edit</button>
              <button className="btn-line !px-3 !py-1.5" onClick={() => confirm(`Delete branch "${b.name}"? Its products stay, set to all branches.`) && call('DELETE', `/api/admin/branches/${b.id}`, undefined, 'Branch removed.')}>Delete</button>
            </span>])} />
        : <p className="py-6 text-center text-muted">No branches yet. Add your first branch to assign products and receive orders per branch.</p>}
    </div>
  );
}

// ---------- Shop profile (manager edits own shop; admin can edit any) ----------
export function ShopProfile({ shop, admin }: { shop: AShop; admin: boolean }) {
  const { call, msg, busy } = useApi();
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const g = (k: string) => String(f.get(k) ?? '').trim();
    await call('PATCH', `/api/admin/shops/${shop.id}`, {
      tagline: g('tagline') || null, about: g('about') || null, address: g('address'), city: g('city'), district: g('district'),
      phone: g('phone'), email: g('email'), hours: lines(g('hours')), policies: lines(g('policies')), coverUrl: g('cover') || null,
      ...(admin ? { status: g('status'), verified: f.get('verified') === 'on' } : {}),
    }, 'Shop updated.');
  }
  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <Msg m={msg} />
      <Field label="Tagline" wide><input name="tagline" defaultValue={shop.tagline} className="field" /></Field>
      <Field label="Address"><input name="address" required defaultValue={shop.address} className="field" /></Field>
      <Field label="City"><input name="city" required defaultValue={shop.city} className="field" /></Field>
      <Field label="District"><input name="district" required defaultValue={shop.district} className="field" /></Field>
      <Field label="Phone"><input name="phone" required defaultValue={shop.phone} className="field" /></Field>
      <Field label="Email"><input name="email" type="email" required defaultValue={shop.email} className="field" /></Field>
      <Field label="Cover image link"><input name="cover" defaultValue={shop.coverUrl} className="field" /></Field>
      <Field label="Opening hours (one per line)"><textarea name="hours" rows={3} defaultValue={shop.hours.join('\n')} className="field" /></Field>
      <Field label="Shop policies (one per line)" wide><textarea name="policies" rows={4} defaultValue={shop.policies.join('\n')} className="field" /></Field>
      <Field label="About" wide><textarea name="about" rows={4} defaultValue={shop.about} className="field" /></Field>
      {admin && <>
        <Field label="Status"><select name="status" defaultValue={shop.status} className="field">{['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'].map((s) => <option key={s}>{s}</option>)}</select></Field>
        <label className="flex items-center gap-2 self-end pb-3 text-sm"><input name="verified" type="checkbox" defaultChecked={shop.verified} /> Verified badge</label>
      </>}
      <div className="sm:col-span-2"><button className="btn-dark" disabled={busy}>Save shop</button></div>
    </form>
  );
}

// ---------- Metal rates ----------
export function RatesPanel({ shopId, rates }: { shopId: string; rates: Record<string, number> }) {
  const { call, msg, busy } = useApi();
  const [r, setR] = useState<Record<string, number>>({ '24K': 0, '22K': 0, '18K': 0, Silver: 0, ...rates });
  return (
    <div className="max-w-md"><Msg m={msg} />
      <p className="mb-4 text-[13px] text-muted">Today’s per-gram rates in NPR for your shop.</p>
      <div className="grid gap-4">
        {Object.entries(r).map(([k, v]) => (
          <div key={k}><label className="label" htmlFor={`r${k}`}>{k} (Rs. / g)</label>
            <input id={`r${k}`} type="number" min={0} className="field" value={v} onChange={(e) => setR({ ...r, [k]: Number(e.target.value) })} /></div>
        ))}
        <button className="btn-dark" disabled={busy} onClick={() => call('PUT', '/api/admin/rates', { shopId, rates: Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Math.round(v)])) }, 'Rates saved.')}>Save rates</button>
      </div>
    </div>
  );
}

// ---------- Categories & collections (super admin) ----------
export function TaxonomyPanel({ kind, items }: { kind: 'categories' | 'collections'; items: ATax[] }) {
  const { call, msg, busy } = useApi();
  const [edit, setEdit] = useState<ATax | null>(null);
  const [adding, setAdding] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = { name: String(f.get('name')).trim(), blurb: String(f.get('blurb')).trim() || null, image: String(f.get('image')).trim() || null };
    if (await call(edit ? 'PATCH' : 'POST', edit ? `/api/admin/taxonomy/${kind}/${edit.id}` : `/api/admin/taxonomy/${kind}`, body, 'Saved.')) { setEdit(null); setAdding(false); }
  }
  if (edit || adding) return (
    <form onSubmit={submit} className="grid max-w-xl gap-4"><Msg m={msg} />
      <Field label="Name"><input name="name" required defaultValue={edit?.name} className="field" /></Field>
      <Field label="Short description"><input name="blurb" defaultValue={edit?.blurb} className="field" /></Field>
      <Field label="Image link"><input name="image" defaultValue={edit?.image} className="field" /></Field>
      <div className="flex gap-3"><button className="btn-dark" disabled={busy}>Save</button><button type="button" className="btn-line" onClick={() => { setEdit(null); setAdding(false); }}>Cancel</button></div>
    </form>
  );
  return (
    <div><Msg m={msg} />
      <button className="btn-dark mb-4 !py-2" onClick={() => setAdding(true)}>Add {kind === 'categories' ? 'category' : 'collection'}</button>
      <Table head={['Name', 'Description', ...(kind === 'categories' ? ['Products'] : []), '']} rows={items.map((c) => [c.name, <span key="b" className="text-muted">{c.blurb}</span>, ...(kind === 'categories' ? [c.count ?? 0] : []),
        <span key="a" className="flex gap-2"><button className="btn-line !px-3 !py-1.5" onClick={() => setEdit(c)}>Edit</button>
          <button className="btn-line !px-3 !py-1.5" onClick={() => confirm(`Delete “${c.name}”?`) && call('DELETE', `/api/admin/taxonomy/${kind}/${c.id}`, undefined, 'Deleted.')}>Delete</button></span>])} />
    </div>
  );
}

// ---------- Shops, managers and applications (super admin) ----------
export function ShopsPanel({ shops }: { shops: AShop[] }) {
  const { call, msg, busy } = useApi();
  const [open, setOpen] = useState<AShop | null>(null);
  const [mgr, setMgr] = useState<AShop | null>(null);
  async function addManager(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (await call('POST', '/api/admin/managers', { shopId: mgr!.id, name: f.get('name'), email: f.get('email'), password: f.get('password') }, 'Manager login saved.')) setMgr(null);
  }
  if (open) return <div><button className="btn-line mb-5 !py-2" onClick={() => setOpen(null)}>← All shops</button><ShopProfile shop={open} admin /></div>;
  if (mgr) return (
    <form onSubmit={addManager} className="grid max-w-md gap-4"><Msg m={msg} />
      <p className="text-[13px] text-muted">Set the shop manager login for <strong>{mgr.name}</strong>. Current manager: {mgr.managerEmail}.</p>
      <Field label="Manager name"><input name="name" required className="field" /></Field>
      <Field label="Email"><input name="email" type="email" required className="field" /></Field>
      <Field label="Password (min. 8 characters)"><input name="password" type="password" minLength={8} required autoComplete="new-password" className="field" /></Field>
      <div className="flex gap-3"><button className="btn-dark" disabled={busy}>Save login</button><button type="button" className="btn-line" onClick={() => setMgr(null)}>Cancel</button></div>
    </form>
  );
  return (
    <div><Msg m={msg} />
      <Table head={['Shop', 'City', 'Manager', 'Products', 'Status', '']} rows={shops.map((s) => [s.name, s.city, <span key="m" className="text-muted">{s.managerEmail}</span>, s.productCount, s.status + (s.verified ? ' · Verified' : ''),
        <span key="a" className="flex gap-2 whitespace-nowrap"><button className="btn-line !px-3 !py-1.5" onClick={() => setOpen(s)}>Edit</button><button className="btn-line !px-3 !py-1.5" onClick={() => setMgr(s)}>Manager login</button>
          <button className="btn-line !px-3 !py-1.5" onClick={() => call('PATCH', `/api/admin/shops/${s.id}`, { status: s.status === 'SUSPENDED' ? 'APPROVED' : 'SUSPENDED' }, 'Shop status updated.')}>{s.status === 'SUSPENDED' ? 'Reinstate' : 'Suspend'}</button></span>])} />
    </div>
  );
}

export function ApplicationsPanel({ apps }: { apps: AApp[] }) {
  const { call, msg } = useApi();
  const [info, setInfo] = useState('');
  async function act(a: AApp, action: 'approve' | 'reject') {
    const j = await call('POST', `/api/admin/applications/${a.id}`, { action }, action === 'approve' ? 'Shop approved and published.' : 'Application rejected.');
    if (j?.tempPassword) setInfo(`Manager login for ${j.email} — temporary password: ${j.tempPassword}. Copy it now; it is shown only once.`);
  }
  return (
    <div><Msg m={msg} />
      {info && <p className="mb-4 border border-gold bg-ivory p-3 text-[13px]">{info}</p>}
      {!apps.length ? <p className="py-6 text-center text-muted">No pending applications.</p> :
        <Table head={['Shop', 'Owner', 'City', 'Registration', 'Applied', '']} rows={apps.map((a) => [a.shopName, <span key="o">{a.ownerName}<br /><span className="text-muted">{a.email}</span></span>, a.city, a.registration, new Date(a.date).toLocaleDateString(),
          <span key="x" className="flex gap-2"><button className="btn-dark !px-3 !py-1.5" onClick={() => act(a, 'approve')}>Approve</button><button className="btn-line !px-3 !py-1.5" onClick={() => act(a, 'reject')}>Reject</button></span>])} />}
    </div>
  );
}

export function SignOut() {
  return <button className="btn-line !py-2" onClick={async () => { await fetch('/api/auth/logout', { method: 'POST' }); window.location.href = '/login'; }}>Sign out</button>;
}

// ---------- Homepage content (super admin) ----------
export function HomepagePanel({ home }: { home: HomeContent }) {
  const { call, msg, busy } = useApi();
  const [hero, setHero] = useState(home.heroImage);
  const [partner, setPartner] = useState(home.partnerImage);
  const [reviews, setReviews] = useState<HomeReview[]>(home.reviews);
  const upd = (i: number, k: keyof HomeReview, v: string | number) => setReviews((r) => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  return (
    <div className="max-w-2xl space-y-5"><Msg m={msg} />
      <Field label="Hero image link (top of the home page)"><input className="field" value={hero} onChange={(e) => setHero(e.target.value)} /></Field>
      <Field label="Partner image link (“Become a partner” section and About page)"><input className="field" value={partner} onChange={(e) => setPartner(e.target.value)} /></Field>
      <h3 className="pt-2 font-serif text-xl">Customer reviews</h3>
      {reviews.map((r, i) => (
        <div key={i} className="grid gap-3 border border-ink/10 p-4 sm:grid-cols-2">
          <Field label="Name"><input className="field" value={r.name} onChange={(e) => upd(i, 'name', e.target.value)} /></Field>
          <Field label="Rating (1–5)"><input className="field" type="number" min={1} max={5} value={r.rating} onChange={(e) => upd(i, 'rating', Number(e.target.value))} /></Field>
          <Field label="Shop"><input className="field" value={r.shop} onChange={(e) => upd(i, 'shop', e.target.value)} /></Field>
          <Field label="Date"><input className="field" value={r.date} onChange={(e) => upd(i, 'date', e.target.value)} /></Field>
          <Field label="Review" wide><textarea className="field" rows={2} value={r.text} onChange={(e) => upd(i, 'text', e.target.value)} /></Field>
          <button className="btn-line !py-1.5 sm:col-span-2 sm:justify-self-start" onClick={() => setReviews(reviews.filter((_, j) => j !== i))}>Remove review</button>
        </div>
      ))}
      <div className="flex gap-3">
        <button className="btn-line" onClick={() => setReviews([...reviews, { name: '', rating: 5, text: '', date: '', shop: '' }])}>Add review</button>
        <button className="btn-dark" disabled={busy} onClick={() => call('PUT', '/api/admin/content', { heroImage: hero, partnerImage: partner, reviews }, 'Homepage updated.')}>Save homepage</button>
      </div>
    </div>
  );
}
