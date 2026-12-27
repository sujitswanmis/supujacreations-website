import PolicyPage, { policyMetadata } from '../PolicyPage';
import { policies } from '../../../data/policies';

const policy = policies.security;
const description =
  'Security architecture, platform access controls, safe usage guidelines, incident response, and responsible vulnerability disclosure for supujacreations.com and SPC Workspace.';

export const metadata = policyMetadata(policy, description);

const highlights = [
  {
    label: 'Transport Security',
    value: 'HTTPS / TLS Encrypted',
    detail: 'All traffic to supujacreations.com and app.supujacreations.com is encrypted.',
  },
  {
    label: 'Access Isolation',
    value: 'Multi-Tenant & RBAC',
    detail: 'Strict branch, department, and role-level module permissions.',
  },
  {
    label: 'Accountability',
    value: 'Audit Trail & Sessions',
    detail: 'Track active device sessions, logins, and key data edits.',
  },
  {
    label: 'Security Triage',
    value: '24–48 Hour Response',
    detail: 'Rapid acknowledgment and investigation of reported security concerns.',
  },
];

const sections = [
  {
    id: 'transport-infrastructure',
    title: 'Website, Cloud Infrastructure & Encryption',
    text: 'We design our public website and SPC Workspace cloud stack on established, industry-standard managed infrastructure with layered security controls.',
    bullets: [
      'Encryption in Transit: Both our public website (supujacreations.com) and SPC Workspace portal (app.supujacreations.com) are served exclusively over HTTPS/TLS.',
      'Managed Cloud Hosting: Hosted on enterprise cloud providers (including Vercel and Supabase) featuring automated OS/platform patching, network firewalls, DDoS mitigation, and encrypted storage at rest managed at the infrastructure layer.',
      'Environment Isolation: Development, staging, and production configurations are logically separated to prevent accidental cross-environment exposure.',
    ],
  },
  {
    id: 'workspace-controls',
    title: 'SPC Workspace Platform Security Controls',
    text: 'Inside SPC Workspace, organizations receive built-in governance features engineered to keep operational data isolated and accountable across teams and branches.',
    bullets: [
      'Multi-Branch & Multi-Tenant Architecture: Logical tenant and branch isolation ensures each company, factory, or regional branch accesses only its own authorized workspace data.',
      'Granular Role & Permission Matrix (RBAC): Administrators control module, tab, and action-level permissions per department and designation (view, create, edit, delete, export).',
      'Active Device Session Controls: Monitor logged-in device sessions and revoke unauthorized or outdated sessions cleanly.',
      'Complete Audit Trail: Login events, user changes, and operational edits are logged for internal review and compliance accountability.',
      'Verification Workflows: Customer OTP-verified service complaint closure, geofenced attendance punch verification, and secure Offline-First Sync across Web PWA, Native Android, and Windows Desktop apps.',
    ],
  },
  {
    id: 'secrets-integrations',
    title: 'API Keys, Secrets & Third-Party Integration Security',
    text: 'SPC Workspace connects with cloud calling, messaging, and AI services. Sensitive credentials are strictly safeguarded from public exposure.',
    bullets: [
      'Server-Side Secret Storage: Database service keys, SMTP credentials, telecom tokens (Plivo/SIP), WhatsApp BSP keys, and AI model API keys (OpenAI, Gemini, Claude) are stored in server-side environment variables or protected backend configurations — never shipped to public browser bundles.',
      'Least-Privilege Access: Custom Google Workspace, Apps Script, and REST API integrations are scoped to only the specific sheets, APIs, and permissions required for the agreed workflow.',
      'Webhook & Input Validation: Form submissions and server endpoints perform input validation before processing or storing data.',
    ],
  },
  {
    id: 'customer-responsibilities',
    title: 'Customer Account Hygiene & Safe Usage',
    text: 'Security is a shared responsibility between SuPuja Creations and your team. Following simple operational hygiene significantly lowers account risk.',
    bullets: [
      'Verify Official Domains: Always confirm the browser address bar shows supujacreations.com or app.supujacreations.com before entering credentials or approving permissions.',
      'Never Send Secrets via Public Forms: Do not enter passwords, OTPs, API keys, bank PINs, or confidential customer files into public inquiry, callback, or demo forms.',
      'Manage Team Access Promptly: Use strong, unique passwords for every staff account and revoke access immediately whenever an employee or contractor leaves your organization.',
      'Secure Sharing for Custom Projects: When granting access for custom automation setup, use temporary or role-scoped invitations rather than sharing master passwords in plain chat.',
    ],
  },
  {
    id: 'payment-safety',
    title: 'Payment & Invoice Verification Safety',
    text: 'Protect your business from impersonation or invoice-diversion fraud when making subscription or project payments.',
    bullets: [
      'Pay only using the verified bank details or official payment gateway links listed on a confirmed quote/invoice issued from sales@supujacreations.com.',
      'If you receive an unexpected payment link or notice any sudden change to bank account details, independently verify it by calling +91 99881 19276 before transferring funds.',
      'SuPuja Creations will never ask for your card CVV, ATM/UPI PIN, banking OTP, or workspace login password over phone, email, or WhatsApp.',
    ],
  },
  {
    id: 'incident-response',
    title: 'Security Incident Response & Breach Notification',
    text: 'In the event of a confirmed security incident affecting customer data or platform availability, our team follows a structured containment and recovery process.',
    bullets: [
      'Immediate triage, containment, and isolation of affected components or credentials.',
      'Root-cause analysis, log review, remediation patch deployment, and verification testing.',
      'Timely written notification to impacted customers (and applicable regulatory bodies under Indian law, including CERT-In directives and the DPDP Act, 2023, where legally required) with clear recommended next steps.',
    ],
  },
  {
    id: 'vulnerability-disclosure',
    title: 'Responsible Vulnerability Disclosure',
    text: 'We welcome good-faith security reports from researchers, customers, and partners who discover a potential vulnerability affecting our website or services.',
    bullets: [
      'What to Include: Affected URL or feature, date/time observed, step-by-step reproduction notes, and minimal non-sensitive screenshots.',
      'Rules of Good Faith: Do not access, modify, or download other users’ data; do not run destructive testing, credential stuffing, spam, or Denial-of-Service (DoS/DDoS) attacks; and allow us reasonable time to remediate before public disclosure.',
      'Remove Sensitive Data: Strip all passwords, tokens, OTPs, and personal data from any attachments sent to us.',
    ],
    callout: {
      title: 'Safe Harbor Notice',
      text: 'Please send vulnerability reports exclusively to sales@supujacreations.com with the subject "Security Concern". Initial triage acknowledgment is typically sent within 24–48 hours.',
    },
  },
];

export default function SecurityPolicyPage() {
  return (
    <PolicyPage
      policy={policy}
      description={description}
      badgeLabel="Security & Trust Center"
      highlights={highlights}
      sections={sections}
      contact={{
        title: 'Report a Security Concern',
        text: 'If you discover a suspected vulnerability, phishing attempt impersonating SuPuja Creations, or unauthorized account activity, report it to our Security Desk immediately. Do not attach live passwords, tokens, or third-party personal data.',
        subject: 'Security Concern — Confidential',
        sla: 'Initial triage acknowledgment within 24–48 hours',
      }}
    />
  );
}
