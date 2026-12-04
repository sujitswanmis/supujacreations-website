const title = 'Factory & Business Flow Management Systems (FMS) | SuPuja Creations';
const description =
  'See how SuPuja Creations builds 10-step Sales Order (S-Order), Production, Procurement, and Dispatch Flow Management Systems (FMS) with automated SLA tracking and real-time accountability.';

export const metadata = {
  title,
  description,
  alternates: {
    canonical: '/fms',
  },
  openGraph: {
    title,
    description,
    url: '/fms',
    siteName: 'SuPuja Creations',
    images: [
      {
        url: '/supuja-logo.png',
        width: 800,
        height: 600,
        alt: 'SuPuja Creations FMS Workflows',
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

export default function FmsLayout({ children }) {
  return children;
}
