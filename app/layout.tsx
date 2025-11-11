import './globals.css';

import type { Metadata } from 'next';
import Link from 'next/link';
import { Poppins, DM_Sans } from 'next/font/google';
import type { ReactNode } from 'react';

const productName = 'Trixies Influencer Keuken';
const productDescription =
  'Een warme keukenwerkplek voor creators om familiegerichte recepten met liefde te ontwikkelen, te voeden en te delen.';

const displayFont = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-display'
});

const bodyFont = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body'
});

export const metadata: Metadata = {
  title: {
    default: productName,
    template: `%s | ${productName}`
  },
  description: productDescription,
  metadataBase: new URL('https://example.com'),
  openGraph: {
    title: productName,
    description: productDescription,
    locale: 'nl_BE',
    type: 'website'
  },
  twitter: {
    card: 'summary_large_image',
    title: productName,
    description: productDescription
  }
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="nl"
      suppressHydrationWarning
      className={`${displayFont.variable} ${bodyFont.variable}`}
    >
      <body className="relative min-h-screen bg-cream text-ink antialiased">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-20 top-0 h-[28rem] w-[28rem] rounded-full bg-brand/20 blur-3xl" />
          <div className="absolute right-[-6rem] top-32 h-[24rem] w-[24rem] rounded-full bg-sky-light/50 blur-3xl" />
          <div className="absolute bottom-[-8rem] left-1/2 h-[26rem] w-[26rem] -translate-x-1/2 rounded-full bg-leaf/25 blur-3xl" />
        </div>
        <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 py-10 md:px-10">
          <header className="mb-14 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <Link href="/" className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-white shadow-[0_18px_36px_rgba(255,102,196,0.28)]">
                TK
              </span>
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.4em] text-ink/70">Trixies tafel</p>
                <h1 className="font-display text-xl font-semibold text-ink">{productName}</h1>
              </div>
            </Link>
            <div className="flex flex-wrap items-center gap-3 text-sm text-ink/80">
              <span className="rounded-full bg-white/80 px-3 py-1 shadow-[0_12px_28px_rgba(93,199,219,0.18)]">
                Aangedreven door Supabase
              </span>
              <span className="rounded-full bg-white/80 px-3 py-1 shadow-[0_12px_28px_rgba(255,102,196,0.2)]">
                Gemaakt met liefde voor gezinnen
              </span>
            </div>
          </header>
          <main className="flex-1 pb-16">{children}</main>
          <footer className="mt-auto border-t border-white/60 pt-6 text-sm text-ink/70">
            Gemaakt voor creators. Gebouwd met Next.js, Tailwind CSS, Radix UI en Supabase.
          </footer>
        </div>
      </body>
    </html>
  );
}

