import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { WhatsAppFAB } from '@/components/whatsapp-fab';
import { FirebaseClientProvider } from '@/firebase';
import { Suspense } from 'react';
import { ReferralTracker } from '@/components/layout/referral-tracker';

export const metadata: Metadata = {
  title: 'VisaStrike Kenya | Fast, Smart Immigration Support',
  description: 'Visa Expired? Overstayed? We move fast — and we move smart. Stabilize your immigration situation, reduce risk, and take the next legal step with structured professional support.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;900&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        {/* Suspense boundary is required for useSearchParams in child components */}
        <Suspense>
            <ReferralTracker />
        </Suspense>
        <FirebaseClientProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <Toaster />
          <WhatsAppFAB />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
