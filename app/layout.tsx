import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Providers from './providers'; // Import Provider-nya

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Sociality',
  description: 'Social Media App MVP',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en'>
      <body className={`${inter.className} bg-[#0B0B0C] antialiased`}>
        {/* Bungkus children dengan Providers */}
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
