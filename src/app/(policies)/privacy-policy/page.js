import PolicyPage, { policyMetadata } from '../PolicyPage';
import { policies } from '../../../data/policies';

const policy = policies.privacy;
const description =
  'How SuPuja Creations collects, uses, protects, and retains personal information across supujacreations.com, demo/inquiry forms, analytics, and SPC Workspace onboarding.';

export const metadata = policyMetadata(policy, description);

const highlights = [
  {
    label: 'Compliance',
    value: 'DPDP Act, 2023 Aligned',
    detail: 'Structured around lawful consent, purpose limitation, and data rights in India.',
  },
  {
    label: 'No Data Selling',
    value: 'Zero Commercial Resale',
    detail: 'We never sell, rent, or trade your personal or business contact data.',
  },
  {
    label: 'Promotional Consent',
    value: '100% Optional Opt-In',
    detail: 'Marketing messages are strictly separate from mandatory policy acceptance.',
  },
  {
    label: 'Your Rights',
    value: 'Access, Correct & Delete',
    detail: 'Withdraw consent or request erasure directly via our Privacy Desk.',
  },
];

const sections = [
  {
    id: 'scope',
    title: 'Scope & Data Fiduciary Role',
    text: 'This Privacy Policy applies to visitors, leads, and business contacts interacting with supujacreations.com, our inquiry and demo booking forms, and related sales correspondence operated by SuPuja Creations.',
    bullets: [
      'For website visitors, inquiries, demo bookings, and billing contacts, SuPuja Creations acts as the Data Fiduciary responsible for determining how that contact information is handled.',
      'For business, customer, dealer, call-log, attendance, and employee data uploaded inside a subscribed SPC Workspace tenant, the subscribing organization acts as the Data Fiduciary (controller) and SuPuja Creations processes that data strictly on its instructions under the applicable service agreement.',
    ],
  },
  {
    id: 'information-collected',
    title: 'Information We Collect',
    text: 'We only collect information relevant to answering your inquiry, delivering our services, securing the website, and fulfilling statutory obligations.',
    bullets: [
      'Inquiry & Demo Form Details: Full name and phone or WhatsApp number (required), plus optional email address, company name, team size/seats, selected services or modular plan, and message notes.',
      'Consent & Audit Metadata: The exact policy acceptance version, UTC submission timestamp, sequential lead reference ID (e.g., SPC-YYYYMMDD-XXXXXX), and whether you opted in to optional promotional communications.',
      'Direct Correspondence: Messages, attachments, and requirements you voluntarily send over email, phone, or WhatsApp.',
      'Technical & Hosting Logs: Standard server diagnostics such as IP address, browser type, device screen dimensions, referring URL, requested pages, and error logs processed to keep the website reliable and secure.',
    ],
  },
  {
    id: 'how-we-use',
    title: 'How We Use Your Information',
    text: 'We process personal information solely for legitimate business, pre-contractual, contractual, and legal purposes.',
    bullets: [
      'Responding to inquiries, scheduling live SPC Workspace demos, preparing modular quotes, and conducting discovery consultations.',
      'Provisioning workspaces, delivering custom MIS/FMS/API automation projects, issuing GST tax invoices, and providing ongoing support.',
      'Improving website usability, page performance, mobile responsiveness, and product explanations using aggregate analytics.',
      'Detecting spam, preventing abuse or fraudulent submissions, enforcing our Terms & Conditions, and complying with applicable tax or legal requirements.',
    ],
    callout: {
      title: 'Zero Resale Commitment',
      text: 'SuPuja Creations does not sell, rent, broker, or auction your personal information or business leads to third-party advertisers or data brokers.',
    },
  },
  {
    id: 'cookies-analytics',
    title: 'Cookies, Analytics, Lead Attribution & Language Preferences',
    text: 'We use essential browser storage and analytics technologies to remember your preferences, understand how visitors use the site, and improve our pages.',
    bullets: [
      'Google Analytics 4 (GA4): Measures aggregate traffic sources, page views, and key interaction events (such as demo, WhatsApp, phone, or workspace login clicks).',
      'Microsoft Clarity: Provides aggregate heatmaps and masked session insights to detect usability friction and layout issues.',
      'First-Party Analytics (Supabase): Uses a browser visitor identifier (supuja_vid, stored up to 365 days in local storage/cookie) and a tab session identifier (supuja_sid in session storage) to measure page views, repeat visits, active dwell duration, scroll depth, UTM parameters, and popup interactions.',
      'Lead Session Attribution: When you voluntarily submit an inquiry, demo booking, or callback popup form, our first-party analytics may associate that active visitor session with your submitted lead reference ID, name, and phone number so our team can understand which pages and modules were most relevant to your request.',
      'Language & Popup Preferences: Uses the googtrans cookie, supuja_selected_lang (local storage), Google Translate, and Google Fonts to render your preferred language and typography. Popup dismissal and recent-submission markers (supuja_dwell_popup_dismissed and supuja_lead_submitted_at) prevent repeated interruptions.',
    ],
    callout: {
      title: 'Managing Cookies & Tracking',
      text: 'You can clear cookies/local storage or restrict tracking at any time via your browser settings, private browsing controls, or Google Analytics opt-out browser add-ons.',
    },
  },
  {
    id: 'promotional-messages',
    title: 'Promotional Communications & Easy Opt-Out',
    text: 'Our inquiry and demo forms provide a separate, optional checkbox for receiving future product updates, service announcements, offers, and demos from SuPuja Creations across WhatsApp, SMS, RCS, Voice Call, and Email (if provided).',
    bullets: [
      'Promotional opt-in is completely optional and is never required to submit an inquiry, receive a quote, or book a live demo.',
      'Transactional follow-ups directly related to an active inquiry, demo, invoice, or support ticket may still be sent so we can fulfill your request.',
      'You may withdraw promotional consent at any time by replying STOP/unsubscribe where supported or by emailing sales@supujacreations.com with your phone number/email and the channels you wish to stop. Opt-out requests are typically honored within 3 business days.',
    ],
  },
  {
    id: 'subprocessors',
    title: 'Service Providers, Sub-Processors & External Links',
    text: 'We share limited personal information only with trusted infrastructure providers required to operate our website and deliver communications — never for their independent marketing.',
    bullets: [
      'Cloud Hosting & Infrastructure: Managed hosting providers (such as Vercel) serving our Next.js web application and APIs.',
      'Database & Backend Storage: Supabase for storing website inquiries, live modular pricing configuration, and first-party analytics records.',
      'Email & Notification Delivery: SMTP/email services used to notify our sales desk and send optional inquiry confirmations.',
      'Analytics & Localization Tools: Google Analytics 4, Microsoft Clarity, Google Translate, and Google Fonts.',
      'External Destinations: This website links to WhatsApp, Facebook, Instagram, and app.supujacreations.com (SPC Workspace). Those platforms operate under their own respective privacy policies and terms.',
    ],
  },
  {
    id: 'retention',
    title: 'Data Retention & Statutory Recordkeeping',
    text: 'We retain personal data only for as long as necessary to fulfill the purpose for which it was collected or as required under Indian law.',
    bullets: [
      'Prospective Inquiry & Lead Records: Retained for the active follow-up lifecycle and reasonable business continuity unless you request earlier deletion.',
      'Contracts, GST Tax Invoices & Billing Records: Retained for up to 8 years (or longer if required by law) to comply with Indian GST, income tax, accounting, and audit obligations.',
      'First-Party Analytics Logs: Retained in our database solely to evaluate website performance and improve customer experience.',
    ],
  },
  {
    id: 'your-rights',
    title: 'Your Privacy Rights (India DPDP Act, 2023 & Applicable Law)',
    text: 'Subject to applicable legal exceptions and identity verification, you have the right to exercise control over your personal information held by SuPuja Creations.',
    bullets: [
      'Right to Access: Request a summary of personal data we hold about you and how it is being used.',
      'Right to Correction & Updating: Ask us to correct inaccurate, incomplete, or outdated contact details.',
      'Right to Erasure: Request deletion of inquiry/personal records that are no longer required for active service delivery or statutory retention.',
      'Right to Withdraw Consent: Revoke optional promotional consent at any time without affecting prior lawful processing.',
      'Right to Grievance Redressal: Raise privacy complaints or concerns directly with our Privacy & Grievance Desk below; we aim to acknowledge within 48 business hours and resolve within 7 business days.',
    ],
  },
  {
    id: 'children-updates',
    title: "Children's Privacy & Policy Updates",
    text: 'Our website, SPC Workspace, and automation services are strictly intended for businesses and adults aged 18 years and older. We do not knowingly collect personal information from minors. If you believe a minor has submitted information through our forms, please notify us for prompt removal. We may update this Privacy Policy periodically to reflect new features, legal requirements, or operational practices; any changes become effective on the updated date and version shown at the top of this page.',
  },
];

export default function PrivacyPolicyPage() {
  return (
    <PolicyPage
      policy={policy}
      description={description}
      badgeLabel="Privacy & Data Protection"
      highlights={highlights}
      sections={sections}
      contact={{
        title: 'Privacy & Grievance Desk',
        text: 'To access, correct, or delete your data, withdraw promotional consent, or raise a privacy grievance, contact us with your Lead Reference ID (if available), phone number, or email used on our site.',
        subject: 'Privacy / Data Rights Request',
        sla: 'Acknowledge within 48 business hours • Resolve within 7 business days',
      }}
    />
  );
}
