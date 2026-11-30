import SpcWorkspaceClient from '../../components/spc-workspace/SpcWorkspaceClient';
import { SPC_META, SPC_FAQS } from '../../data/spcWorkspaceData';
import { getLiveSpcPricing } from '../../lib/spcPricing';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: SPC_META.title,
  description: SPC_META.description,
  keywords: [
    'SPC Workspace',
    'Enterprise Business OS India',
    'All-in-One CRM Software',
    'Cloud Calling Softphone CRM',
    'AI Voice Call Center',
    'Field Force GPS Tracking App',
    'Distributor Dealer Management System',
    '13-Stage Order Pipeline',
    'WhatsApp Business API Automation',
    'Geofenced HR Attendance',
    'SuPuja Creations',
  ],
  alternates: {
    canonical: '/spc-workspace',
  },
  openGraph: {
    title: SPC_META.title,
    description: SPC_META.description,
    url: `${SPC_META.websiteUrl}/spc-workspace`,
    siteName: 'SuPuja Creations',
    images: [
      {
        url: '/supuja-logo.png',
        width: 800,
        height: 600,
        alt: 'SPC Workspace by SuPuja Creations',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: SPC_META.title,
    description: SPC_META.description,
    images: ['/supuja-logo.png'],
  },
};

export default async function SpcWorkspacePage() {
  const livePricing = await getLiveSpcPricing();

  const softwareAppJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'SPC Workspace',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web, Android, Windows',
    description: SPC_META.description,
    url: `${SPC_META.websiteUrl}/spc-workspace`,
    provider: {
      '@type': 'Organization',
      name: 'SuPuja Creations',
      url: SPC_META.websiteUrl,
    },
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'INR',
      lowPrice: String(livePricing.lowestYearlyRate),
      highPrice: String(livePricing.highestBundleRate),
      offerCount: String(livePricing.totalModuleCount),
    },
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: SPC_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareAppJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <SpcWorkspaceClient initialPricing={livePricing} />
    </>
  );
}
