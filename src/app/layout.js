import './globals.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AnalyticsScripts from '../components/AnalyticsScripts';
import DwellLeadPopup from '../components/DwellLeadPopup';

export const metadata = {
  title: 'SuPuja Creations | SPC Workspace (All-in-One Business OS) & Enterprise Automation',
  description: 'SuPuja Creations builds SPC Workspace — an all-in-one CRM, Cloud Calling, AI Copilot, Live GPS Field Force, 13-Stage Order & WhatsApp Business OS — alongside custom MIS, FMS, Google Workspace & REST API automation solutions.',
  keywords: [
    'SuPuja Creations',
    'SPC Workspace',
    'SPC Workplace',
    'SuPuja Creations Workspace',
    'SuPuja Creations Workplace',
    'SPC Workspace Login',
    'All-in-One CRM India',
    'Cloud Calling CRM',
    'Field Force GPS Tracking',
    'MIS Automation Agency',
    'Business Process Automation',
    'Google Sheets Automation',
    'Google Apps Script Development',
    'Manufacturing Process Digitization',
    'Business Workflow FMS',
    'TrackOlap API Integration',
    'Smart Attendance System',
    'Looker Studio Dashboards'
  ],
  authors: [{ name: 'SuPuja Creations', url: 'https://supujacreations.com' }],
  metadataBase: new URL('https://supujacreations.com'),
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google:
      process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
      '7qdxNmJLt4xf-smgxvFEm8DKR1tv9kUfY1h_LVPu6pk',
  },
  icons: {
    icon: '/supuja-logo.png',
    shortcut: '/supuja-logo.png',
    apple: '/supuja-logo.png',
  },
  openGraph: {
    title: 'SuPuja Creations | SPC Workspace (All-in-One Business OS) & Enterprise Automation',
    description: 'SPC Workspace Business OS (CRM, Cloud Softphone, AI Copilot, Field GPS, 13-Stage Orders & WhatsApp) plus custom Google Workspace, FMS & REST API automation by SuPuja Creations.',
    url: 'https://supujacreations.com',
    siteName: 'SuPuja Creations',
    images: [
      {
        url: '/supuja-logo.png',
        width: 800,
        height: 600,
        alt: 'SuPuja Creations Logo',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SuPuja Creations | SPC Workspace (All-in-One Business OS) & Enterprise Automation',
    description: 'All-in-one SPC Workspace Business OS and custom MIS, FMS, Google Workspace & REST API automation solutions.',
    images: ['/supuja-logo.png'],
  },
};

export const viewport = {
  themeColor: '#070c18',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': 'https://supujacreations.com/#organization',
    'name': 'SuPuja Creations',
    'alternateName': [
      'SPC',
      'SPC Workspace',
      'SPC Workplace',
      'SuPuja Creations Automation',
    ],
    'description': 'Enterprise Business OS (SPC Workspace) and MIS & Business Automation Agency providing CRM, Cloud Calling, Field Force, Google Workspace, FMS, and API automation solutions.',
    'url': 'https://supujacreations.com',
    'logo': 'https://supujacreations.com/supuja-logo.png',
    'image': 'https://supujacreations.com/supuja-logo.png',
    'telephone': '+91-9988119276',
    'email': 'sales@supujacreations.com',
    'areaServed': {
      '@type': 'Country',
      'name': 'India',
    },
    'contactPoint': {
      '@type': 'ContactPoint',
      'telephone': '+91-9988119276',
      'email': 'sales@supujacreations.com',
      'contactType': 'sales',
      'areaServed': 'IN',
      'availableLanguage': ['English', 'Hindi'],
    },
    'sameAs': [
      'https://www.facebook.com/supujacreations',
      'https://www.instagram.com/supujacreations'
    ],
    'address': {
      '@type': 'PostalAddress',
      'addressCountry': 'IN'
    },
    'hasOfferCatalog': {
      '@type': 'OfferCatalog',
      'name': 'SuPuja Creations Products & Services',
      'itemListElement': [
        {
          '@type': 'Offer',
          'itemOffered': {
            '@type': 'SoftwareApplication',
            'name': 'SPC Workspace',
            'url': 'https://supujacreations.com/spc-workspace',
          },
        },
        {
          '@type': 'Offer',
          'itemOffered': {
            '@type': 'Service',
            'name': 'Enterprise MIS, FMS & Google Workspace Automation',
            'url': 'https://supujacreations.com/services',
          },
        },
      ],
    },
  };

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': 'https://supujacreations.com/#website',
    name: 'SuPuja Creations',
    alternateName: ['SPC Workspace', 'SPC Workplace', 'SuPuja Creations Automation'],
    url: 'https://supujacreations.com',
    publisher: {
      '@id': 'https://supujacreations.com/#organization',
    },
  };

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </head>
      <body>
        <AnalyticsScripts />
        <Navbar />
        <main style={{ minHeight: '80vh', position: 'relative' }}>
          {children}
        </main>
        <Footer />
        <DwellLeadPopup />
      </body>
    </html>
  );
}
