const title = 'Automation, MIS, CRM, FMS & API Services | SuPuja Creations';
const description =
  'Explore enterprise business automation services by SuPuja Creations: SPC Workspace Business OS, Google Workspace & Apps Script automation, multi-stage FMS, CRM, REST API integrations, and custom web applications.';

export const metadata = {
  title,
  description,
  alternates: {
    canonical: '/services',
  },
  openGraph: {
    title,
    description,
    url: '/services',
    siteName: 'SuPuja Creations',
    images: [
      {
        url: '/supuja-logo.png',
        width: 800,
        height: 600,
        alt: 'SuPuja Creations Services',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['/supuja-logo.png'],
  },
};

export default function ServicesLayout({ children }) {
  return children;
}
