import PolicyPage, { policyMetadata } from '../PolicyPage';
import { policies } from '../../../data/policies';

const policy = policies.privacy;
const description = 'How SuPuja Creations handles personal information when you visit our website, contact us, or request a demo.';

export const metadata = policyMetadata(policy, description);

const sections = [
  {
    title: 'Information we receive',
    text: 'Our inquiry and demo forms ask for your name and phone or WhatsApp number. You can also provide your email address, company name, services or plan of interest, team size, and a message where the form offers those fields. If you contact us by email or WhatsApp, we receive the information you choose to share there. Our hosting provider may process technical information such as your IP address and requested pages to deliver the website and diagnose problems.',
  },
  {
    title: 'How we use your information',
    text: 'We use the details you provide to respond to your inquiry, arrange a demo, prepare a quote, and follow up on the services you asked about. We may also use those details to manage an existing service relationship or respond to a legal obligation.',
  },
  {
    title: 'Promotional messages',
    text: 'The inquiry and demo forms let you opt in to communications about products, services, offers, and updates from SuPuja Creations via WhatsApp, SMS, RCS, voice calls, and email if you provide an email address. This permission is optional. We record your acceptance of the Terms & Conditions and Privacy Policy and any promotional permission with your inquiry. To withdraw promotional permission, email us at the address below with the phone number or email address you used and the channels you want to opt out of.',
  },
  {
    title: 'Service providers and external sites',
    text: 'We use Supabase to store inquiries and email services to send inquiry notifications. This site links to services such as WhatsApp and the SPC Workspace sign-in page. The privacy terms of those services, and any applicable SPC Workspace agreement, describe how information is handled there.',
  },
  {
    title: 'Cookies, analytics, and language preferences',
    text: 'We use Google Analytics, Microsoft Clarity, and our own first-party analytics stored in Supabase to measure aggregate website traffic, repeat visits, page views, active time on pages, heatmaps, masked session insights, and key interactions (such as demo or inquiry actions) so we can improve the site. The language selector also uses a cookie and browser local storage to remember your language preference, and the website loads Google Translate and Google Fonts. You can manage or block cookies and analytics tracking through your browser settings or Google Analytics opt-out tools.',
  },
  {
    title: 'Retention and your choices',
    text: 'We retain inquiry records as needed to respond, manage related services, resolve disputes, or meet recordkeeping obligations. You can ask to access, correct, or delete your personal information, or request that we stop contacting you. We may verify your identity before acting and may need to retain certain records where the law requires it.',
  },
];

export default function PrivacyPolicyPage() {
  return (
    <PolicyPage
      policy={policy}
      description={description}
      sections={sections}
      contact={{
        title: 'Privacy requests',
        text: 'For a privacy question or request, email us with the inquiry reference if you have one.',
        subject: 'Privacy request',
      }}
    />
  );
}
