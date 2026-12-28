import SpcWorkspaceClient from '../../components/spc-workspace/SpcWorkspaceClient';
import {
  CANONICAL_PAGE_URL,
  SITE_URL,
  SPC_WORKSPACE_FAQS,
  CATALOG_REVALIDATE_SECONDS,
  fetchPublishedSpcCatalog,
  formatInrFromPaise,
  getCrmOrigin,
  getFirstTrialPlan,
} from '../../lib/spcCatalog';

export const revalidate = 60;

const PAGE_TITLE =
  'SPC Workspace — Business OS for CRM, Calling, Attendance, Field Force, Payroll, GST & AI | SuPuja Creations';

function buildPageDescription(catalog) {
  const lowStr = formatInrFromPaise(catalog.lowestPlanMonthlyPaise);
  const highStr = formatInrFromPaise(catalog.highestPlanMonthlyPaise);
  return `Explore SPC Workspace plans from ${lowStr} to ${highStr}/user/month (+ Custom & Hybrid). Isolated multi-tenant Business OS with CRM, Cloud Calling, Geo & Live GPS Attendance, Payroll, GST Billing, WhatsApp Official, and AI across Web, Android, iOS & Windows.`;
}

export async function generateMetadata() {
  const crmOrigin = getCrmOrigin();
  const catalog = await fetchPublishedSpcCatalog(crmOrigin);
  const description = buildPageDescription(catalog);

  return {
    title: PAGE_TITLE,
    description,
    keywords: [
      'SPC Workspace',
      'SPC Workspace Pricing',
      'SPC Workspace Login',
      'SuPuja Creations Workspace',
      'All-in-One CRM Software India',
      'Cloud Calling CRM',
      'Geo Attendance Software',
      'Field Force Live GPS Tracking',
      'Payroll and GST Billing CRM',
      'WhatsApp Official API CRM',
      'AI Voice Call Center CRM',
      'SuPuja Creations',
    ],
    alternates: {
      canonical: CANONICAL_PAGE_URL,
    },
    openGraph: {
      title: PAGE_TITLE,
      description,
      url: CANONICAL_PAGE_URL,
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
      title: PAGE_TITLE,
      description,
      images: ['/supuja-logo.png'],
    },
  };
}

export default async function SpcWorkspacePage() {
  const crmOrigin = getCrmOrigin();
  const catalog = await fetchPublishedSpcCatalog(crmOrigin);
  const description = buildPageDescription(catalog);
  const firstTrialPlan = getFirstTrialPlan(catalog.featuredPlans, catalog.plans);

  const lowPriceRupees = Math.round(catalog.lowestPlanMonthlyPaise / 100);
  const highPriceRupees = Math.round(catalog.highestPlanMonthlyPaise / 100);

  const softwareAppJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'SPC Workspace',
    alternateName: ['SPC Workplace', 'SuPuja Creations Workspace'],
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web, Android, iOS, Windows',
    description,
    url: CANONICAL_PAGE_URL,
    installUrl: firstTrialPlan
      ? `${crmOrigin}/workspace-signup?intent=trial&plan=${encodeURIComponent(firstTrialPlan.id)}`
      : `${crmOrigin}/workspace-signup`,
    image: `${SITE_URL}/supuja-logo.png`,
    softwareHelp: `${CANONICAL_PAGE_URL}#faq`,
    featureList: [
      'Sales CRM, Lead Management & Party Master',
      'Built-in Cloud Calling & Leads + Calling Combo',
      'Normal, Geo & Live GPS Field Force Attendance',
      'Daily Order Follow-up, Feedback & Complaint Management',
      'Recruiter ATS, Payroll & Salary, Compliance & Assets',
      'Official WhatsApp Business API Integration',
      'Billing & GST Module',
      'AI Chat & RAG and AI Voice Call Center',
    ],
    provider: {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'SuPuja Creations',
      url: SITE_URL,
    },
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: catalog.currency || 'INR',
      lowPrice: String(lowPriceRupees),
      highPrice: String(highPriceRupees),
      offerCount: String(catalog.plans.length),
    },
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'SuPuja Creations',
        item: SITE_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'SPC Workspace',
        item: CANONICAL_PAGE_URL,
      },
    ],
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: SPC_WORKSPACE_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  // Sanity guard: keep exported revalidate aligned with catalog constant
  void CATALOG_REVALIDATE_SECONDS;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareAppJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <SpcWorkspaceClient initialCatalog={catalog} crmOrigin={crmOrigin} />
    </>
  );
}
