const title = 'Automation Case Studies & Delivered Systems | SuPuja Creations';
const description =
  'Browse real-world production case studies delivered by SuPuja Creations across manufacturing FMS, CRM, vendor portals, REST API sync, GPS attendance, and MIS automation.';

export const metadata = {
  title,
  description,
  alternates: {
    canonical: '/projects',
  },
  openGraph: {
    title,
    description,
    url: '/projects',
    siteName: 'SuPuja Creations',
    images: [
      {
        url: '/supuja-logo.png',
        width: 800,
        height: 600,
        alt: 'SuPuja Creations Projects & Case Studies',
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

export default function ProjectsLayout({ children }) {
  return children;
}
