import './globals.css';
import { Suspense } from 'react';
import { ThemeProvider } from '@/context/ThemeContext';
import { CarProvider } from '@/context/CarContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata = {
  title: "DriveMate | India's Premium Car Rental Service",
  description: 'Rent premium SUVs, luxury sedans, electric and sports cars across India with 24/7 support and unlimited kilometres.',
  icons: {
    icon: '/favicon.png',
  },
};

const COLOR_SCHEME_INIT_SCRIPT = `
try {
  var saved = localStorage.getItem('color-scheme');
  if (saved === 'light' || saved === 'dark') {
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute('content', saved);
  }
} catch (e) {}
`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: COLOR_SCHEME_INIT_SCRIPT }} />
        <link rel="icon" href="/favicon.png" />
      </head>
      <body suppressHydrationWarning>
        <ThemeProvider>
          <CarProvider>
            <Suspense fallback={<nav className="navbar" />}>
              <Navbar />
            </Suspense>
            <Suspense fallback={<div style={{ minHeight: '80vh' }} />}>
              {children}
            </Suspense>
            <Footer />
          </CarProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
