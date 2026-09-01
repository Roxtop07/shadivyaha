import './globals.css';
import type { Metadata } from 'next';
import { ToastProvider } from '@/components/ui/toast';
import { I18nProvider } from '@/context/i18n-context';

export const metadata: Metadata = {
  title: 'Shaddi Vivah — Luxury Wedding Operations Platform',
  description: 'Ultra-high-stakes Indian destination wedding operations platform. Real-time RSVP analytics, airport transfer coordination, palace suite allocation, and automated WhatsApp guest concierge.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen bg-[#FDFBF7] text-[#1A1D20]">
        <I18nProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
