import 'server-only';
import { PrismaClient, type Prisma } from '@prisma/client';
import { HERO_IMAGE, PARTNER_IMAGE, reviewsHome, type Category, type Product, type Review, type Shop } from './data';

const g = globalThis as unknown as { prisma?: PrismaClient };

/**
 * Supabase's direct host (db.<ref>.supabase.co) is IPv6-only, which serverless hosts such as Vercel cannot reach.
 * When DATABASE_URL uses it, connect through the project's IPv4 connection pooler instead (same credentials).
 */
export function resolveDatabaseUrl(raw = process.env.DATABASE_URL): string | undefined {
  if (!raw) return raw;
  try {
    const u = new URL(raw);
    const m = u.hostname.match(/^db\.([a-z0-9]+)\.supabase\.co$/);
    if (!m || process.env.SUPABASE_DIRECT === '1') return raw;
    const region = process.env.SUPABASE_POOLER_HOST ?? 'aws-0-ap-southeast-2.pooler.supabase.com';
    u.username = `${decodeURIComponent(u.username)}.${m[1]}`;
    u.hostname = region;
    u.port = '6543';
    u.searchParams.set('pgbouncer', 'true');
    if (!u.searchParams.has('connection_limit')) u.searchParams.set('connection_limit', '1');
    return u.toString();
  } catch { return raw; }
}

const url = resolveDatabaseUrl();
export const db = g.prisma ?? new PrismaClient(url ? { datasources: { db: { url } } } : undefined);
if (process.env.NODE_ENV !== 'production') g.prisma = db;

const productInclude = { shop: { select: { slug: true, name: true, city: true } }, category: { select: { slug: true, name: true } } } satisfies Prisma.ProductInclude;
type ProductRow = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

const toProduct = (r: ProductRow, total: number): Product => ({
  slug: r.slug, name: r.name, category: r.category.slug, categoryName: r.category.name,
  shop: r.shop.slug, shopName: r.shop.name, shopCity: r.shop.city,
  price: r.price, compareAt: r.compareAt ?? undefined, material: r.material as Product['material'], purity: r.purity,
  weight: Number(r.weightGrams), stone: r.stone ?? 'None', sizes: r.sizes, stock: r.stock, badge: r.badge ?? undefined,
  collection: r.collection ?? '', images: r.images, description: r.description, rating: r.rating, reviewCount: r.reviewCount,
  popularity: r.popularity, order: total - r.sortOrder,
});

const visible = { published: true, shop: { status: 'APPROVED' as const } };

export async function listProducts(where: Prisma.ProductWhereInput = {}): Promise<Product[]> {
  const [rows, total] = await Promise.all([
    db.product.findMany({ where: { ...visible, ...where }, include: productInclude, orderBy: { sortOrder: 'asc' } }),
    db.product.count(),
  ]);
  return rows.map((r) => toProduct(r, total));
}

export async function getProduct(slug: string) {
  const r = await db.product.findFirst({ where: { slug, ...visible }, include: productInclude });
  return r ? toProduct(r, await db.product.count()) : null;
}

export async function listProductsBySlugs(slugs: string[]) {
  return listProducts({ slug: { in: slugs } });
}

export async function listCategories(): Promise<Category[]> {
  const rows = await db.category.findMany({ orderBy: { sortOrder: 'asc' } });
  return rows.map((c) => ({ slug: c.slug, name: c.name, image: c.image ?? '', blurb: c.blurb ?? '' }));
}

export type CollectionCard = { slug: string; name: string; blurb: string; image: string };
export async function listCollections(): Promise<CollectionCard[]> {
  const rows = await db.collection.findMany({ orderBy: { sortOrder: 'asc' } });
  return rows.map((c) => ({ slug: c.slug, name: c.name, blurb: c.blurb ?? '', image: c.image ?? '' }));
}

export type HomeReview = { name: string; rating: number; text: string; date: string; shop: string };
export type HomeContent = { heroImage: string; partnerImage: string; reviews: HomeReview[] };

/** Home page content from the database, falling back to the built-in defaults until the admin edits it. */
export async function getHomeContent(): Promise<HomeContent> {
  const rows = await db.siteContent.findMany();
  const m = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return {
    heroImage: typeof m.heroImage === 'string' && m.heroImage ? m.heroImage : HERO_IMAGE,
    partnerImage: typeof m.partnerImage === 'string' && m.partnerImage ? m.partnerImage : PARTNER_IMAGE,
    reviews: Array.isArray(m.reviews) ? (m.reviews as HomeReview[]) : reviewsHome,
  };
}

type ShopRow = Prisma.ShopGetPayload<{ include: { _count: { select: { products: true } } } }>;
const toShop = (s: ShopRow): Shop => ({
  slug: s.slug, name: s.name, tagline: s.tagline ?? '', city: s.city, district: s.district, address: s.address,
  phone: s.phone, email: s.email, hours: s.hours, about: s.about ?? '', rating: s.rating, reviewCount: s.reviewCount,
  since: s.since, verified: s.verified, cover: s.coverUrl ?? '', categories: s.categorySlugs, collections: s.collections,
  policies: s.policies, reviews: (s.sampleReviews as Review[] | null) ?? [], productCount: s._count.products,
});

export async function listShops(): Promise<Shop[]> {
  const rows = await db.shop.findMany({ where: { status: 'APPROVED' }, include: { _count: { select: { products: true } } }, orderBy: { name: 'asc' } });
  return rows.map(toShop);
}

export async function getShop(slug: string) {
  const r = await db.shop.findFirst({ where: { slug, status: 'APPROVED' }, include: { _count: { select: { products: true } } } });
  return r ? toShop(r) : null;
}
