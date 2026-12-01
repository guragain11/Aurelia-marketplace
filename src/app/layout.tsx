import type { Metadata } from 'next';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/lib/store';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { SITE } from '@/lib/data';
import { listCategories } from '@/lib/queries';

// Pages read the live database, so they render per request instead of at build time
// (the build machine has no database access and would otherwise fail while prerendering).
export const dynamic = 'force-dynamic';

const serif = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-serif' });
const sans = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: 'Aurelia — Jewellery Marketplace', template: '%s | Aurelia' },
  description: 'Discover jewellery from trusted jewellery shops. Compare collections and find the perfect jewellery for every occasion.',
  openGraph: { type: 'website', siteName: 'Aurelia', title: 'Aurelia — Jewellery Marketplace', description: SITE.tagline },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const categories = await listCategories();
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <StoreProvider>
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter categories={categories} />
        </StoreProvider>
      </body>
    </html>
  );
}
