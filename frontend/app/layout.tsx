import type { Metadata } from 'next';
import '@fontsource/anton/400.css';
import '@fontsource-variable/inter-tight';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'Areeb Sajid — AI/ML Engineer | Generative & Agentic AI',
  description:
    'Portfolio of Muhammad Rana Areeb Sajid. Scroll-driven 3D portfolio and AI Digital Twin powered by Agentic RAG, LangGraph, FastAPI, and PostgreSQL/pgvector.',
  icons: {
    icon: [
      { url: '/icon.png', type: 'image/png', sizes: '192x192' },
      { url: '/favicon.ico', sizes: '48x48' },
    ],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/frames/manifest.json" as="fetch" crossOrigin="anonymous" />
        <link rel="preload" href="/frames/lg/f000.webp" as="image" media="(min-width: 820px)" />
        <link rel="preload" href="/frames/sm/f000.webp" as="image" media="(max-width: 819px)" />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
