import type { Metadata } from 'next';
import { VendorDashboard } from '@/components/vendor-dashboard';
import { requireStaff } from '@/lib/auth';
import { loadAdminData } from '@/lib/admin-queries';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Shop Manager', robots: { index: false } };

export default async function VendorPage({ searchParams }: { searchParams: Promise<{ shop?: string }> }) {
  const staff = await requireStaff('VENDOR');
  const data = await loadAdminData(staff);
  const { shop: want } = await searchParams;
  const shop = data.shops.find((s) => s.id === want) ?? data.shops[0];
  if (!shop) return <div className="wrap py-16 text-center text-muted">No shop is assigned to your account yet. Please contact the Aurelia admin.</div>;
  return <VendorDashboard shop={shop} data={{ ...data, branches: data.branches.filter((b) => b.shopId === shop.id), products: data.products.filter((p) => p.shopId === shop.id) }} />;
}
