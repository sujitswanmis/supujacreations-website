import PolicyPage, { policyMetadata } from '../PolicyPage';
import { policies } from '../../../data/policies';

const policy = policies.security;
const description = 'How to use SuPuja Creations’ website and payment instructions safely, and where to report a security concern.';

export const metadata = policyMetadata(policy, description);

const sections = [
  {
    title: 'Website and sign-in',
    text: 'Our public website is served over HTTPS at supujacreations.com. Sign in to SPC Workspace using app.supujacreations.com. If you receive an unexpected sign-in link, open the Workspace address directly and check the domain before entering your details.',
  },
  {
    title: 'Credentials and confidential files',
    text: 'Keep passwords, verification codes, API keys, and confidential files out of public inquiry and demo forms. If a project needs access to your systems, agree on a secure way to share access and grant only the permissions needed for the work.',
  },
  {
    title: 'Payment safety',
    text: 'Use the payment instructions on your confirmed invoice or quote. If you receive an unexpected request for payment or a change to bank details, verify it using the contact details on our website before sending funds. Keep card PINs and payment verification codes private.',
  },
];

export default function SecurityPolicyPage() {
  return (
    <PolicyPage
      policy={policy}
      description={description}
      sections={sections}
      contact={{
        title: 'Report a security concern',
        text: 'Include the affected page or service, when you noticed the issue, and a brief description. Remove passwords, tokens, and other people’s information from any attachments.',
        subject: 'Security concern',
      }}
    />
  );
}
