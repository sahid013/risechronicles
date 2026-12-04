import type { Metadata, Viewport } from 'next';
import { Anton, Fredoka, Hind_Siliguri, Nunito } from 'next/font/google';
import { InViewObserver } from '@/components/brand/InViewObserver';
import { JsonLd } from '@/components/ui/JsonLd';
import { siteConfig } from '@/config/site';
import { getDictionary } from '@/lib/i18n';
import { organizationLd, websiteLd } from '@/lib/seo';
import './globals.css';

const anton = Anton({ weight: '400', subsets: ['latin'], variable: '--font-anton', display: 'swap' });
const fredoka = Fredoka({ subsets: ['latin'], variable: '--font-fredoka', display: 'swap' });
// Reading font: 'optional' avoids a late repaint of the hero text (LCP). Cached after the first visit.
const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito', display: 'optional' });
const hind = Hind_Siliguri({ weight: ['400', '600', '700'], subsets: ['bengali'], variable: '--font-hind', display: 'swap', preload: false });

const t = getDictionary('en');

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: t.meta.homeTitle, template: `%s` },
  description: t.meta.homeDescription,
  applicationName: siteConfig.name,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', siteName: siteConfig.name, locale: 'en_US', title: t.meta.homeTitle, description: t.meta.homeDescription, url: '/' },
  twitter: { card: 'summary_large_image', title: t.meta.homeTitle, description: t.meta.homeDescription },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: '#BFE8FF',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anton.variable} ${fredoka.variable} ${nunito.variable} ${hind.variable}`} suppressHydrationWarning>
      <head>
        {/* Lets CSS hold entry animations until in view. Without JS, everything is visible. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <link rel="preconnect" href="https://i.ytimg.com" />
      </head>
      <body>
        {children}
        <InViewObserver />
        <JsonLd data={[organizationLd(), websiteLd()]} />
      </body>
    </html>
  );
}
