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
    'name': 'SuPuja Creations',
    'description': 'Enterprise Business OS (SPC Workspace) and MIS & Business Automation Agency providing CRM, Cloud Calling, Field Force, Google Workspace, FMS, and API automation solutions.',
    'url': 'https://supujacreations.com',
    'telephone': '+91-9988119276',
    'email': 'sales@supujacreations.com',
    'sameAs': [
      'https://www.facebook.com/supujacreations',
      'https://www.instagram.com/supujacreations'
    ],
    'address': {
      '@type': 'PostalAddress',
      'addressCountry': 'IN'
    }
  };

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'SuPuja Creations',
    url: 'https://supujacreations.com',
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
