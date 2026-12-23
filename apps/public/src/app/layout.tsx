import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { siteName, siteUrl } from './site-config';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const siteTitle = 'Psicóloga online para mulheres | Ana Paula Boaventura';
const siteDescription =
  'Psicoterapia online para mulheres adultas, por vídeo, em todo o Brasil. Atendimento particular com a psicóloga Ana Paula Boaventura, CRP 04/84622.';

const contact = {
  email: 'anapaulaboaventura.psi@gmail.com',
  telephone: '+55 31 97358-9839',
  instagramUrl: 'https://instagram.com/anapaulaboaventura.psi',
  linktreeUrl: 'https://linktr.ee/anapaulaboaventura.psi',
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': `${siteUrl}#person`,
      name: 'Ana Paula Boaventura de Moura',
      alternateName: 'Ana Paula Boaventura',
      jobTitle: 'Psicóloga',
      description: siteDescription,
      url: siteUrl,
      image: `${siteUrl}/images/landing/ana-hero.jpeg`,
      email: `mailto:${contact.email}`,
      telephone: contact.telephone,
      sameAs: [contact.instagramUrl, contact.linktreeUrl],
      worksFor: {
        '@id': `${siteUrl}#business`,
      },
    },
    {
      '@type': ['ProfessionalService', 'LocalBusiness'],
      '@id': `${siteUrl}#business`,
      name: siteName,
      url: siteUrl,
      image: [
        `${siteUrl}/images/landing/ana-hero.jpeg`,
        `${siteUrl}/images/landing/ana-about.jpeg`,
      ],
      description: siteDescription,
      telephone: contact.telephone,
      email: contact.email,
      sameAs: [contact.instagramUrl, contact.linktreeUrl],
      areaServed: {
        '@type': 'Country',
        name: 'Brasil',
      },
      serviceType: [
        'Psicoterapia online',
        'Atendimento psicológico para mulheres',
      ],
      founder: {
        '@id': `${siteUrl}#person`,
      },
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: '%s | Ana Psicologia',
  },
  description: siteDescription,
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.png', type: 'image/png' },
    ],
    apple: [{ url: '/icon.png', type: 'image/png' }],
  },
  applicationName: siteName,
  keywords: [
    'psicóloga online',
    'psicoterapia online',
    'psicóloga para mulheres',
    'terapia para mulheres',
    'atendimento psicológico online',
    'acolhimento psicológico',
    'Ana Paula Boaventura',
  ],
  authors: [{ name: 'Ana Paula Boaventura' }],
  creator: 'Ana Paula Boaventura',
  publisher: siteName,
  category: 'health',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName,
    title: siteTitle,
    description: siteDescription,
    url: '/',
    images: [
      {
        url: '/opengraph-image.png',
        width: 1200,
        height: 630,
        alt: 'Ana Paula Boaventura | Psicóloga Online',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
    images: ['/opengraph-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: '#ffffff',
  colorScheme: 'light',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
          }}
        />
      </body>
    </html>
  );
}
