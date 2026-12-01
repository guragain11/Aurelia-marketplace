'use client';
import { Dashboard, Stat, Table, type Module } from '@/components/dashboard';
import { ApplicationsPanel, HomepagePanel, OrdersPanel, ProductsPanel, ShopsPanel, SignOut, TaxonomyPanel } from '@/components/admin-panels';
import { npr } from '@/lib/data';
import type { AAdminData } from '@/lib/admin-queries';

const makeModules = (d: AAdminData): Module[] => {
  const revenue = d.orders.filter((o) => !['CANCELLED', 'REFUNDED'].includes(o.status)).reduce((n, o) => n + o.total, 0);
  return [
    { id: 'analytics', label: 'Dashboard Analytics', render: () => (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Shops" value={String(d.shops.length)} /><Stat label="Products" value={String(d.products.length)} />
        <Stat label="Orders" value={String(d.orders.length)} note={`${npr(revenue)} revenue (latest 200)`} /><Stat label="Pending approvals" value={String(d.applications.length)} />
      </div>) },
    { id: 'approvals', label: `Shop Approvals${d.applications.length ? ` (${d.applications.length})` : ''}`, render: () => <ApplicationsPanel apps={d.applications} /> },
    { id: 'shops', label: 'Jewellery Shop Management', render: () => <ShopsPanel shops={d.shops} /> },
    { id: 'products', label: 'Product Management', render: () => <ProductsPanel products={d.products} shops={d.shops} categories={d.categories} collections={d.collections} showShop /> },
    { id: 'categories', label: 'Category Management', render: () => <TaxonomyPanel kind="categories" items={d.categories} /> },
    { id: 'collections', label: 'Homepage Collections', render: () => <TaxonomyPanel kind="collections" items={d.collections} /> },
    { id: 'home', label: 'Homepage Management', render: () => <HomepagePanel home={d.home} /> },
    { id: 'orders', label: 'Order Management', render: () => <OrdersPanel orders={d.orders} /> },
    { id: 'reviews', label: 'Reviews Management', render: () => d.reviews.length
      ? <Table head={['Reviewer', 'About', 'Rating', 'Review']} rows={d.reviews.map((r) => [r.who, r.target, `${r.rating}/5`, r.text])} />
      : <p className="py-6 text-center text-muted">No customer reviews yet.</p> },
    { id: 'customers', label: 'Customer Management' }, { id: 'payments', label: 'Payment Management' }, { id: 'commission', label: 'Commission Management' },
    { id: 'plans', label: 'Subscription Plans' }, { id: 'banners', label: 'Banner Management' }, { id: 'seo', label: 'SEO Management' },
    { id: 'reports', label: 'Reports' }, { id: 'settings', label: 'Platform Settings' },
  ];
};

export function AdminDashboard({ data }: { data: AAdminData }) {
  return <Dashboard title="Super Admin" who="Aurelia platform" modules={makeModules(data)} actions={<SignOut />} />;
}
