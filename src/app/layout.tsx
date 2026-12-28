import type { Metadata } from 'next';
import { Cinzel, UnifrakturCook, Pirata_One } from 'next/font/google';
import './globals.css';
import './scroll.css';
import './shard-nav.css';

// Medieval display font for the project scroll.
const cinzel = Cinzel({
  variable: '--font-medieval',
  subsets: ['latin'],
  weight: ['400', '600', '700'],
});

// Display fonts for the welcome board and footer crest.
const unifraktur = UnifrakturCook({
  variable: '--font-fraktur',
  subsets: ['latin'],
  weight: '700',
});

const pirata = Pirata_One({
  variable: '--font-pirata',
  subsets: ['latin'],
  weight: '400',
});

const description =
  'Tejas Tyagi is a software engineer and UMBC CS graduate building AI agents, embedded systems, ML research and full-stack platforms: Orcus (OS control agent), ZenAir (patent-pending breathing device), RushiGo and more.';

export const metadata: Metadata = {
  metadataBase: new URL('https://tejas.orcus.ink'),
  title: 'Tejas Tyagi · Software Engineer (Agents, Systems & ML)',
  description,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'Tejas Tyagi',
    title: 'Tejas Tyagi · Software Engineer',
    description,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tejas Tyagi · Software Engineer',
    description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${unifraktur.variable} ${pirata.variable} h-full antialiased`}
    >
      {/* suppressHydrationWarning: browser extensions (e.g. Grammarly) inject
          data-gr-* attributes onto <body> before React hydrates, which would
          otherwise trip a hydration mismatch warning. */}
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
