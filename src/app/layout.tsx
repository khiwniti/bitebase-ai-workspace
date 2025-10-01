import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/lib/auth/context';
import { BiteBaseStateProvider } from '@/lib/state';
import { AsyncErrorBoundary } from '@/components/ui/error-boundary';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'BiteBase Intelligence',
  description: 'AI-powered market research and data analysis for Bangkok cafés and restaurants',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AsyncErrorBoundary>
          <AuthProvider>
            <BiteBaseStateProvider>
              {children}
            </BiteBaseStateProvider>
          </AuthProvider>
        </AsyncErrorBoundary>
      </body>
    </html>
  );
}