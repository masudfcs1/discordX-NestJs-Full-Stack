import type { Metadata } from 'next';
import React from 'react';
import { AppProvider } from '@/providers/app-provider';
import './globals.css';

export const metadata: Metadata = {
  title: 'DiscordX — Real-Time Communication Platform',
  description: 'Production-oriented Discord-inspired communication platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased bg-[#313338] text-[#dbdee1]">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
