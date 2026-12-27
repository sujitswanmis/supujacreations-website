import PolicyPage, { policyMetadata } from '../PolicyPage';
import { policies } from '../../../data/policies';

const policy = policies.cancellation;
const description =
  'Clear rules for rescheduling demos, cancelling custom projects or SPC Workspace SaaS subscriptions, non-refundable third-party charges, and approved refund processing timelines.';

export const metadata = policyMetadata(policy, description);

const highlights = [
  {
    label: 'Live Demos',
    value: 'Free Reschedule / Cancel',
    detail: 'Cancel or move free product demos anytime at zero cost.',
  },
  {
    label: 'SaaS Renewals',
    value: '7-Day Advance Notice',
    detail: 'Submit written notice at least 7 days before your next billing date.',
  },
  {
    label: 'Refund Timeline',
    value: '5–7 Business Days',
    detail: 'Approved refunds return strictly to your original payment method.',
  },
  {
    label: 'Data Export',
    value: '15-Day Export Window',
    detail: 'Request workspace data export assistance before or up to 15 days after expiry.',
  },
];

const sections = [
  {
    id: 'demos-consultations',
    title: 'Free Demos & Paid Consultations',
    text: 'We keep scheduling flexible so your team can evaluate SPC Workspace and our automation services without pressure.',
    bullets: [
      'Free Live Product Demos: You may cancel or reschedule anytime at zero charge by replying to your confirmation email or messaging us on WhatsApp with your preferred new slot.',
      'Paid Discovery / Consulting Sessions (if booked): Eligible for a 100% refund or free one-time reschedule if cancelled at least 24 hours before the scheduled session. Cancellations within 24 hours or unannounced no-shows are non-refundable, though we may offer one courtesy reschedule at our discretion.',
    ],
  },
  {
    id: 'saas-subscriptions',
    title: 'SPC Workspace SaaS Subscriptions',
    text: 'SPC Workspace offers flexible Monthly, Quarterly (5% off), Half-Yearly (10% off), and Yearly (20% off) prepaid billing cycles. Subscriptions do not force lock-in beyond your selected billing cycle.',
    bullets: [
      'Stopping Renewal: Send a written cancellation request at least 7 calendar days prior to your upcoming renewal date to avoid charges for the next billing cycle.',
      'Current Active Cycle: Upon cancellation, your workspace remains accessible through the end of the already-paid billing period. Unused days or months within a prepaid cycle (Monthly, Quarterly, Half-Yearly, or Yearly) are non-refundable unless covered by the Eligible Refund Scenarios below.',
      'Volume / Discounted Plans: Cancelling a discounted multi-month plan mid-cycle does not generate prorated cash refunds for the remainder of the discounted term.',
      'Post-Expiry Data Export: Contact our support desk before your subscription ends — or within 15 calendar days after expiry — for assistance exporting your business records in standard formats (CSV/Excel).',
    ],
  },
  {
    id: 'custom-projects',
    title: 'Custom Automation, MIS, FMS & Development Projects',
    text: 'Custom projects involve dedicated solution architecture, Google Workspace/Apps Script coding, API integration, and staff training.',
    bullets: [
      'Before Project Kickoff: If you cancel in writing within 48 hours of advance payment and before discovery/development work has commenced, you are eligible for a refund of the advance minus non-recoverable payment gateway/transaction charges (if any).',
      'After Project Kickoff: Once scoping, architecture, or development begins, fees for completed milestones, active sprint hours, and delivered modules are non-refundable. Any unstarted future milestones are cancelled without further charge.',
      'Written Handover: Upon settlement of completed work, completed deliverables covered by paid milestones will be handed over as outlined in your accepted proposal.',
    ],
  },
  {
    id: 'non-refundable',
    title: 'Non-Refundable Fees & Third-Party Usage Charges',
    text: 'Certain one-time onboarding work and pass-through telecom/API charges are incurred immediately with external providers and cannot be reversed.',
    bullets: [
      'One-Time Official WhatsApp API Setup Fee (₹1,999): Non-refundable once onboarding, Meta BSP submission, or API configuration work has been initiated.',
      'Third-Party Usage & Credits: Consumed or provisioned Plivo/SIP telecom call minutes, WhatsApp Business conversation charges, SMS/RCS credits, AI API tokens, domain registrations, SSL, or third-party cloud hosting subscriptions billed at actuals.',
      'Completed Customizations & On-Site Visits: Travel, accommodation, or executed on-site Gemba walk expenses already incurred.',
      'Statutory Taxes (18% GST): GST already remitted to government authorities cannot be refunded directly except through a formal GST Credit Note where legally applicable.',
    ],
    callout: {
      title: 'Important Clarity',
      text: 'All SaaS prices shown on supujacreations.com exclude 18% GST and third-party telecom/messaging usage charges. Please review your Proforma Invoice (PI) before payment.',
    },
  },
  {
    id: 'eligible-refunds',
    title: 'Eligible Refund Scenarios',
    text: 'A refund request will be approved under the following verified circumstances:',
    bullets: [
      'Duplicate Payment: You were accidentally charged more than once for the same invoice, order, or billing cycle.',
      'Verified Billing Error: A verified overcharge occurred relative to your signed quote or Proforma Invoice.',
      'Service Non-Provisioning: A paid SPC Workspace subscription or booked service could not be provisioned or delivered solely due to a technical failure attributable to SuPuja Creations.',
      'Pre-Kickoff Cancellation: Cancellation meets the explicit window specified above for paid consultations or custom project advances.',
    ],
  },
  {
    id: 'refund-timeline',
    title: 'Refund Review & Processing Timeline',
    text: 'We handle refund reviews transparently and issue written confirmation at every stage.',
    bullets: [
      'Review Window: Our Billing Desk reviews every complete cancellation or refund request and sends written approval or explanation within 3–5 business days.',
      'Refund Processing SLA: Once approved, refunds are initiated and credited strictly to your original payment method (UPI, NetBanking/NEFT/IMPS, Debit/Credit Card, or Payment Gateway source) within 5–7 business days.',
      'Confirmation Proof: After initiation, we share the refund amount, date, and transaction/UTR reference number in writing. Actual posting time may vary slightly depending on your bank or card issuer.',
    ],
  },
  {
    id: 'how-to-request',
    title: 'How to Submit a Cancellation or Refund Request',
    text: 'To help us process your request quickly without back-and-forth delays, please include the following details in your email:',
    bullets: [
      'Your full name and company / workspace name.',
      'Invoice number, Proforma Invoice (PI), transaction ID, or Lead Reference ID.',
      'Registered email address and phone / WhatsApp number.',
      'Requested effective cancellation date and a brief reason for the cancellation or refund request.',
      'Supporting proof (if applicable, e.g., duplicate transaction screenshot).',
    ],
  },
];

export default function CancellationPolicyPage() {
  return (
    <PolicyPage
      policy={policy}
      description={description}
      badgeLabel="Billing, Cancellation & Refunds"
      highlights={highlights}
      sections={sections}
      contact={{
        title: 'Billing & Cancellation Desk',
        text: 'Send your cancellation, renewal stop, data export, or refund request with your invoice/transaction reference and company name.',
        subject: 'Cancellation / Refund Request',
        sla: 'Written review within 3–5 business days • Approved refunds in 5–7 business days',
      }}
    />
  );
}
