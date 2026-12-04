const title = 'Technical Skills & Formula Encyclopedia | SuPuja Creations';
const description =
  'Detailed breakdown of SuPuja Creations engineering capabilities: Google Sheets advanced formulas, Google Apps Script, Next.js, Supabase PostgreSQL, Looker Studio, and REST API automation.';

export const metadata = {
  title,
  description,
  alternates: {
    canonical: '/skills',
  },
  openGraph: {
    title,
    description,
    url: '/skills',
    siteName: 'SuPuja Creations',
    images: [
      {
        url: '/supuja-logo.png',
        width: 800,
        height: 600,
        alt: 'SuPuja Creations Technical Skills',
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

export default function SkillsLayout({ children }) {
  return children;
}
