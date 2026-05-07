import type { Metadata } from 'next';
import { Playfair_Display, DM_Sans, DM_Mono } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/dao/Header';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const dmMono = DM_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['300', '400', '500'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Nexus DAO — Governance',
  description: 'Decentralized governance for the Nexus protocol. Vote on proposals, manage the treasury, and shape the future.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${dmSans.variable} ${dmMono.variable}`}>
      <body className="bg-dao-bg text-dao-text font-body antialiased min-h-screen">
        {/* Background effects */}
        <div className="fixed inset-0 bg-grid-pattern opacity-100 pointer-events-none" />
        <div className="fixed inset-0 bg-radial-glow pointer-events-none" />

        <div className="relative z-10">
          <Header />
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
