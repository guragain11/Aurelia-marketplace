'use client';
import Link from 'next/link';
import { Dashboard, Stat, Table, type Module } from '@/components/dashboard';
import { BranchesPanel, InventoryPanel, OrdersPanel, ProductsPanel, RatesPanel, ShopProfile, SignOut } from '@/components/admin-panels';
import { npr } from '@/lib/data';
import type { AAdminData, AShop } from '@/lib/admin-queries';

const makeModules = (shop: AShop, d: AAdminData): Module[] => {
  const revenue = d.orders.filter((o) => !['CANCELLED', 'REFUNDED'].includes(o.status)).reduce((n, o) => n + o.total, 0);
  return [
    { id: 'overview', label: 'Dashboard Overview', render: () => (
      <div className="space-y-8">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Revenue" value={npr(revenue)} note="Excludes cancelled / refunded" /><Stat label="Orders" value={String(d.orders.length)} />
          <Stat label="Products" value={String(d.products.length)} /><Stat label="Low stock" value={String(d.products.filter((p) => p.stock <= 5).length)} />
        </div>
        {shop.status === 'PENDING' && <p className="border border-gold/40 bg-ivory p-3 text-[13px]">Your shop is awaiting admin approval. You can already add branches and products; they appear publicly once approved.</p>}
        <p className="text-[13px] text-muted">Shop status: <strong>{shop.status}</strong>{shop.verified ? ' · Verified' : ''}. <Link href={`/shops/${shop.slug}`} className="underline">View public storefront</Link></p>
      </div>) },
    { id: 'profile', label: 'Shop Profile', render: () => <ShopProfile shop={shop} admin={false} /> },
    { id: 'branches', label: 'Shop Branches', render: () => <BranchesPanel shopId={shop.id} branches={d.branches} /> },
    { id: 'products', label: 'Product Management', render: () => <ProductsPanel products={d.products} shops={[shop]} branches={d.branches} categories={d.categories} collections={d.collections} showShop={false} /> },
    { id: 'inventory', label: 'Inventory & Prices', render: () => <InventoryPanel products={d.products} /> },
    { id: 'rates', label: 'Metal Rate Management', render: () => <RatesPanel shopId={shop.id} rates={d.rates[shop.id] ?? {}} /> },
    { id: 'orders', label: 'Orders', render: () => <OrdersPanel orders={d.orders} /> },
    { id: 'reviews', label: 'Reviews', render: () => d.reviews.length
      ? <Table head={['Reviewer', 'About', 'Rating', 'Review']} rows={d.reviews.map((r) => [r.who, r.target, `${r.rating}/5`, r.text])} />
      : <p className="py-6 text-center text-muted">No customer reviews yet.</p> },
    { id: 'promo', label: 'Promotions' }, { id: 'reports', label: 'Sales Reports' }, { id: 'staff', label: 'Staff Management' },
  ];
};

export function VendorDashboard({ shop, data }: { shop: AShop; data: AAdminData }) {
  return <Dashboard title="Shop Manager" who={shop.name} modules={makeModules(shop, data)} actions={<SignOut />} />;
}
