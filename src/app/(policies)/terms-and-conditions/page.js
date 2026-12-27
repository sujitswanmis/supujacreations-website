import PolicyPage, { policyMetadata } from '../PolicyPage';
import { policies } from '../../../data/policies';

const policy = policies.terms;
const description =
  'Binding terms governing use of supujacreations.com, SPC Workspace SaaS subscriptions (Web, Android & Windows), and custom automation, MIS, FMS, and consulting engagements.';

export const metadata = policyMetadata(policy, description);

const highlights = [
  {
    label: 'Inquiries & Demos',
    value: 'Zero Obligation',
    detail: 'Submitting a form or booking a live demo never creates a purchase commitment.',
  },
  {
    label: 'Data Ownership',
    value: '100% Client-Owned',
    detail: 'You always retain full ownership of your CRM, order, dealer, and HR data.',
  },
  {
    label: 'Calling & Messaging',
    value: 'TRAI / DLT / Meta Rules',
    detail: 'Clients must follow applicable telecom, WhatsApp, and employee-consent laws.',
  },
  {
    label: 'Governing Law',
    value: 'Laws of India',
    detail: 'Includes IT Act, 2000 & DPDP Act, 2023 compliance framework.',
  },
];

const sections = [
  {
    id: 'acceptance',
    title: 'Acceptance & Scope of Terms',
    text: 'By accessing supujacreations.com, submitting an inquiry or demo request, or subscribing to SPC Workspace and related automation services provided by SuPuja Creations, you agree to these Terms & Conditions. If you are acting on behalf of a company or organization, you confirm that you have the authority to bind that entity to these terms. Where a separate signed Master Services Agreement (MSA), Proposal, or Proforma Invoice (PI) contains specific commercial terms, that signed document will take precedence for the conflicting commercial clause.',
  },
  {
    id: 'website-use',
    title: 'Lawful Website Use & Prohibited Conduct',
    text: 'You may browse this website to learn about our products and services, use the interactive pricing/ROI calculators for estimation, request quotes, or book live demos. You agree to:',
    bullets: [
      'Provide accurate, current contact details when submitting inquiry, demo, or callback forms.',
      'Not scrape, reverse engineer, probe vulnerabilities without authorization, disrupt servers, inject malicious code, or attempt unauthorized access to any portal or database.',
      'Not impersonate SuPuja Creations, its team members, or third parties, or submit fraudulent/spam inquiries.',
    ],
  },
  {
    id: 'pricing-gst-usage',
    title: 'Modular Pricing, Quotes, 18% GST & Third-Party Usage',
    text: 'Website pricing, Ready-Made Bundles, and the Build Your Own Plan calculator help businesses estimate costs transparently. Final commercial terms are confirmed on your written quote, Proforma Invoice (PI), or subscription order.',
    bullets: [
      'Taxes: All listed prices are exclusive of 18% GST. Valid GST tax invoices (IGST or CGST + SGST) are issued upon payment.',
      'Billing Cycles & Discounts: Discounts for Quarterly (5% off), Half-Yearly (10% off), and Yearly (20% off) cycles apply to the prepaid duration selected. Active prepaid terms remain price-locked until the next renewal cycle.',
      'One-Time Setup Fees: Items such as the Official WhatsApp API Suite include a separate one-time setup & onboarding fee (₹1,999), clearly disclosed prior to order confirmation.',
      'Pass-Through Usage Charges: Telecom call minutes (Plivo/SIP), WhatsApp Business conversation charges, SMS/RCS credits, and external AI/API usage are billed separately at actuals and are not included in base SaaS seat licenses.',
      'No Commitment on Inquiries: Submitting an inquiry, custom calculator quote, or demo request does not obligate you to purchase any service.',
    ],
  },
  {
    id: 'acceptable-use',
    title: 'Acceptable Use: Cloud Calling, WhatsApp, SMS, AI & Field GPS',
    text: 'SPC Workspace provides powerful communication, AI, and workforce visibility tools. Subscribing organizations remain solely responsible for lawful, ethical, and compliant usage across their teams.',
    bullets: [
      'Telecom & Messaging Compliance: Customers must comply with applicable TRAI regulations, DND preferences, DLT template/header registration requirements (India), and Meta WhatsApp Business & Commerce policies. Unsolicited spam, illegal telemarketing, phishing, or deceptive campaigns are strictly prohibited.',
      'Recipient Opt-In: You must obtain valid opt-in consent before sending automated WhatsApp, SMS, RCS, email, or AI outbound voice calls to your contacts.',
      'Employee Monitoring & GPS Consent: When enabling Live GPS field tracking, route playback, call recording, or geofenced attendance for employees or contractors, the subscribing organization is solely responsible for issuing required internal workplace notices and obtaining any consent required under applicable law.',
      'Enforcement: Violations of acceptable use or unlawful activity may result in immediate suspension or termination of affected modules or accounts without refund to protect platform integrity and telecom partners.',
    ],
  },
  {
    id: 'custom-projects',
    title: 'Custom Project Delivery, Milestones & Change Requests',
    text: 'For custom Google Sheets, Apps Script, REST API, Looker Studio, web app, and multi-stage Factory FMS projects, deliverables, timelines, client dependencies, and milestone payments are specified in your accepted written proposal.',
    bullets: [
      'Project timelines depend on timely client inputs, sample sheets, approvals, and required access.',
      'Requests outside the signed scope (additional stages, extra integrations, or new reports) are evaluated as Change Requests and confirmed in writing with revised timing and fees before execution.',
      'SuPuja Creations provides handover documentation, video walkthroughs, or SOP guidance as agreed in the project scope.',
    ],
  },
  {
    id: 'payments-renewals',
    title: 'Payments, Renewals, Suspension & Cancellations',
    text: 'All subscription fees and project milestones are payable according to the due dates stated on your invoice or Proforma Invoice.',
    bullets: [
      'Overdue Accounts: Unpaid renewals past their expiry date may enter a temporary grace or read-only period before account access is suspended. Reactivation occurs promptly upon cleared payment.',
      'Cancellation & Refunds: All rules for rescheduling demos, stopping renewals, custom project cancellations, non-refundable setup/usage charges, and the 5–7 business day refund timeline are governed by our Cancellation & Refund Policy (/cancellation-policy).',
    ],
  },
  {
    id: 'ip-ownership',
    title: 'Intellectual Property & 100% Customer Data Ownership',
    text: 'Clear boundaries protect both our platform technology and your confidential business data.',
    bullets: [
      'Platform & Brand IP: SuPuja Creations and its licensors retain all rights, title, and interest in the website, branding, logos, software source code, SPC Workspace architecture, UI designs, reusable frameworks, and documentation. Active SaaS subscriptions grant a limited, non-exclusive, non-transferable license to use the platform during the paid term.',
      'Your Business Data: You retain 100% ownership of all leads, party/dealer records, orders, complaints, call recordings, attendance records, uploaded files, and documents you enter into SPC Workspace or supply for custom projects. We do not claim ownership over your business data.',
      'Custom Deliverables: Ownership or license rights for custom-engineered spreadsheets, scripts, or standalone web applications are defined explicitly in the accepted project agreement upon full payment.',
    ],
  },
  {
    id: 'availability-ai',
    title: 'Service Availability, AI Outputs & Third-Party Integrations',
    text: 'We work to keep SPC Workspace and deployed automations reliable, fast, and accessible across Web (PWA), Android, and Windows Desktop — including Offline-First Sync support where applicable.',
    bullets: [
      'Maintenance & Availability: Scheduled maintenance or urgent security updates may occasionally require brief downtime. We make commercially reasonable efforts to minimize disruption.',
      'Third-Party Provider Dependencies: Integrations relying on Google Workspace, Meta WhatsApp Cloud/BSPs, Plivo/SIP carriers, Supabase, Vercel, SMS/RCS gateways, or AI model providers (OpenAI, Google Gemini, Anthropic Claude) remain subject to those providers’ uptime, rate limits, pricing changes, and terms.',
      'AI-Assisted Outputs: Responses generated by AI Copilot (RAG) or AI Voice Agents are probabilistic and assistive in nature. Users should independently verify critical financial, tax, legal, medical, or contractual figures before acting on AI-generated outputs.',
    ],
  },
  {
    id: 'liability',
    title: 'Disclaimer of Warranties & Limitation of Liability',
    text: 'To the maximum extent permitted by applicable Indian law:',
    bullets: [
      'Except as expressly guaranteed in a signed written agreement, this website and general SaaS services are provided on an "as is" and "as available" basis without implied warranties of uninterrupted or error-free operation.',
      'Neither party shall be liable for indirect, incidental, special, punitive, or consequential damages — including lost profits, lost business opportunities, or third-party carrier outages.',
      'SuPuja Creations’ total aggregate liability arising from or related to a specific service claim shall not exceed the net subscription fees actually paid by you for that specific service during the 3 months preceding the claim (or 100% of the relevant milestone fee paid for a one-time custom project).',
    ],
  },
  {
    id: 'governing-law',
    title: 'Confidentiality, Force Majeure, Governing Law & Disputes',
    text: 'Both parties agree to keep non-public pricing, technical credentials, and business data confidential except where disclosure is required by law or authorized for service delivery.',
    bullets: [
      'Force Majeure: Neither party is liable for delays caused by events beyond reasonable control, including natural disasters, strikes, widespread telecom/internet blackouts, government actions, or major cloud provider outages.',
      'Governing Law: These Terms & Conditions are governed by and construed in accordance with the laws of India, including the Information Technology Act, 2000 and the Digital Personal Data Protection Act, 2023 (where applicable).',
      'Dispute Resolution: In the event of any dispute, both parties agree to first attempt good-faith amicable resolution via written notice for 15 business days. Unresolved disputes shall be subject to the exclusive jurisdiction of the competent courts in India.',
      'Revisions: We may revise these terms from time to time; the updated version and effective date at the top of this page govern subsequent use.',
    ],
  },
];

export default function TermsAndConditionsPage() {
  return (
    <PolicyPage
      policy={policy}
      description={description}
      badgeLabel="Terms of Service"
      highlights={highlights}
      sections={sections}
      contact={{
        title: 'Legal & Commercial Inquiries',
        text: 'Need clarification on these Terms & Conditions, an enterprise MSA, custom licensing, white-label terms, or a quote before onboarding? Reach out to our team.',
        subject: 'Terms & Conditions Inquiry',
        sla: 'Response within 2 business days',
      }}
    />
  );
}
