import type { Metadata } from 'next';
import { Space_Grotesk, Inter } from 'next/font/google';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import './globals.css';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'NightCast — Stargazing Forecast Intelligence',
  description:
    'Is tonight a good night to stargaze? Get instant sky quality scores, hourly cloud forecasts, moon phase info, and see what planets and deep sky objects are visible tonight.',
  keywords: [
    'stargazing',
    'astronomy',
    'night sky',
    'stargazing forecast',
    'cloud cover',
    'moon phase',
    'planet visibility',
    'telescope',
    'astrophotography',
    'sky quality',
  ],
  openGraph: {
    title: 'NightCast — Stargazing Forecast Intelligence',
    description:
      'Enter your location — instantly see if tonight is worth setting up your telescope, what\'s visible, and when to look.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NightCast — Stargazing Forecast Intelligence',
    description:
      'Enter your location — instantly see if tonight is worth setting up your telescope, what\'s visible, and when to look.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${inter.variable}`}>
      <body className="min-h-screen flex flex-col antialiased">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
