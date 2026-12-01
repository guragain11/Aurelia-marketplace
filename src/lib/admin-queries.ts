import 'server-only';
import { db, getHomeContent, type HomeContent } from './queries';
import type { Staff } from './auth';

export type AShop = {
  id: string; slug: string; name: string; tagline: string; about: string; address: string; city: string; district: string;
  phone: string; email: string; hours: string[]; policies: string[]; coverUrl: string; status: string; verified: boolean;
  managerEmail: string; productCount: number;
};
export type ABranch = { id: string; shopId: string; name: string; address: string; city: string; phone: string };
export type AProduct = {
  id: string; slug: string; name: string; shopId: string; shopName: string; categorySlug: string; categoryName: string;
  description: string; price: number; compareAt: number | null; material: string; purity: string; weightGrams: number;
  branchId: string; branchName: string; stone: string; sizes: string[]; stock: number; collection: string; images: string[]; badge: string; published: boolean;
};
export type AOrder = {
  id: string; number: string; date: string; status: string; payment: string; customer: string; phone: string; city: string;
  total: number; items: { name: string; qty: number; price: number; shopName: string; branchName: string; status: string }[];
};
export type ATax = { id: string; slug: string; name: string; blurb: string; image: string; count?: number };
export type AApp = { id: string; shopName: string; ownerName: string; email: string; phone: string; city: string; registration: string; date: string };
export type AAdminData = {
  shops: AShop[]; branches: ABranch[]; products: AProduct[]; orders: AOrder[]; categories: ATax[]; collections: ATax[]; applications: AApp[];
  home: HomeContent; rates: Record<string, Record<string, number>>; reviews: { id: string; rating: number; text: string; who: string; target: string }[];
};

/** Everything the dashboards need, already limited to what this staff member may see. */
export async function loadAdminData(s: Staff): Promise<AAdminData> {
  const admin = s.role === 'ADMIN';
  const shopWhere = admin ? {} : { id: { in: s.shopIds } };
  const [shops, branches, products, orders, categories, collections, apps, rates, reviews] = await Promise.all([
    db.shop.findMany({ where: shopWhere, include: { owner: { select: { email: true } }, _count: { select: { products: true } } }, orderBy: { name: 'asc' } }),
    db.branch.findMany({ where: admin ? {} : { shopId: { in: s.shopIds } }, orderBy: { createdAt: 'asc' } }),
    db.product.findMany({ where: admin ? {} : { shopId: { in: s.shopIds } }, include: { branch: { select: { name: true } }, shop: { select: { name: true } }, category: { select: { slug: true, name: true } } }, orderBy: { sortOrder: 'asc' } }),
    db.order.findMany({
      where: admin ? {} : { items: { some: { shopId: { in: s.shopIds } } } },
      include: { items: { where: admin ? {} : { shopId: { in: s.shopIds } }, include: { branch: { select: { name: true } }, product: { select: { name: true } }, shop: { select: { name: true } } } } },
      orderBy: { createdAt: 'desc' }, take: 200,
    }),
    db.category.findMany({ orderBy: { sortOrder: 'asc' }, include: { _count: { select: { products: true } } } }),
    db.collection.findMany({ orderBy: { sortOrder: 'asc' } }),
    admin ? db.shopApplication.findMany({ where: { status: 'PENDING' }, orderBy: { createdAt: 'desc' } }) : Promise.resolve([]),
    db.metalRate.findMany({ where: admin ? {} : { shopId: { in: s.shopIds } } }),
    db.review.findMany({ where: admin ? {} : { shopId: { in: s.shopIds } }, include: { user: { select: { name: true, email: true } }, shop: { select: { name: true } }, product: { select: { name: true } } }, orderBy: { createdAt: 'desc' }, take: 100 }),
  ]);
  const rateMap: AAdminData['rates'] = {};
  for (const r of rates) (rateMap[r.shopId] ??= {})[r.metal] = r.perGram;
  return {
    shops: shops.map((x) => ({
      id: x.id, slug: x.slug, name: x.name, tagline: x.tagline ?? '', about: x.about ?? '', address: x.address, city: x.city, district: x.district,
      phone: x.phone, email: x.email, hours: x.hours, policies: x.policies, coverUrl: x.coverUrl ?? '', status: x.status, verified: x.verified,
      managerEmail: x.owner.email, productCount: x._count.products,
    })),
    branches: branches.map((b) => ({ id: b.id, shopId: b.shopId, name: b.name, address: b.address, city: b.city, phone: b.phone ?? '' })),
    products: products.map((p) => ({
      id: p.id, slug: p.slug, name: p.name, shopId: p.shopId, shopName: p.shop.name, categorySlug: p.category.slug, categoryName: p.category.name,
      description: p.description, price: p.price, compareAt: p.compareAt, material: p.material, purity: p.purity, weightGrams: Number(p.weightGrams),
      branchId: p.branchId ?? '', branchName: p.branch?.name ?? '', stone: p.stone ?? '', sizes: p.sizes, stock: p.stock, collection: p.collection ?? '', images: p.images, badge: p.badge ?? '', published: p.published,
    })),
    orders: orders.map((o) => {
      const a = o.address as { name?: string; phone?: string; city?: string };
      const items = o.items.map((i) => ({ name: i.product.name, qty: i.qty, price: i.price, shopName: i.shop.name, branchName: i.branch?.name ?? '', status: i.status }));
      return { id: o.id, number: o.number, date: o.createdAt.toISOString(), status: admin ? o.status : (items[0]?.status ?? o.status), payment: o.payment, customer: a.name ?? '', phone: a.phone ?? '', city: a.city ?? '', total: admin ? o.total : items.reduce((n, i) => n + i.qty * i.price, 0), items };
    }),
    categories: categories.map((c) => ({ id: c.id, slug: c.slug, name: c.name, blurb: c.blurb ?? '', image: c.image ?? '', count: c._count.products })),
    collections: collections.map((c) => ({ id: c.id, slug: c.slug, name: c.name, blurb: c.blurb ?? '', image: c.image ?? '' })),
    applications: apps.map((a) => ({ id: a.id, shopName: a.shopName, ownerName: a.ownerName, email: a.email, phone: a.phone, city: a.city, registration: a.registration, date: a.createdAt.toISOString() })),
    home: await getHomeContent(),
    rates: rateMap,
    reviews: reviews.map((r) => ({ id: r.id, rating: r.rating, text: r.text, who: r.user.name ?? r.user.email, target: r.product?.name ?? r.shop?.name ?? '' })),
  };
}
