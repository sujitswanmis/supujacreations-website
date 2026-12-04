const title = 'Contact SuPuja Creations | Book Free Automation Consultation';
const description =
  'Connect with SuPuja Creations for SPC Workspace live demos, custom MIS & FMS architecture, Google Workspace automation, and REST API integrations via inquiry form or WhatsApp.';

export const metadata = {
  title,
  description,
  alternates: {
    canonical: '/contact',
  },
  openGraph: {
    title,
    description,
    url: '/contact',
    siteName: 'SuPuja Creations',
    images: [
      {
        url: '/supuja-logo.png',
        width: 800,
        height: 600,
        alt: 'Contact SuPuja Creations',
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

export default function ContactLayout({ children }) {
  return children;
}
