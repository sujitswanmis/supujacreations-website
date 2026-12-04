import PolicyPage, { policyMetadata } from '../PolicyPage';
import { policies } from '../../../data/policies';

const policy = policies.terms;
const description = 'Terms for using the SuPuja Creations website and engaging us for SPC Workspace, business automation, or consulting services.';

export const metadata = policyMetadata(policy, description);

const sections = [
  {
    title: 'Using the website',
    text: 'You may use this website to learn about our services, request a quote, or book a demo. Provide accurate information when contacting us. Use the website lawfully and avoid interfering with its operation, impersonating others, or attempting to access accounts or systems without permission.',
  },
  {
    title: 'Quotes, pricing, and service agreements',
    text: 'Website pricing and feature descriptions help you compare options. Before confirming a purchase, review the written quote or subscription terms for the final scope, billing period, fees, taxes, third-party usage charges, and support arrangements. An inquiry or demo request has no purchase commitment. Your accepted terms govern the services you purchase.',
  },
  {
    title: 'Project delivery and changes',
    text: 'Your written proposal or service agreement sets the deliverables, timeline, and payment milestones for a custom project. If requirements or dependencies change, confirm any updates to the scope, timing, and fees in writing. See our Cancellation Policy for how to submit a cancellation or refund request.',
  },
  {
    title: 'Website content and project materials',
    text: 'SuPuja Creations and its licensors retain their rights in the site’s branding, text, and materials. Reusing those materials requires permission unless permitted by law. Your agreement describes the ownership and usage rights for project deliverables and any materials you supply.',
  },
  {
    title: 'Third-party services and your rights',
    text: 'Third-party tools used in an integration may have their own terms, availability, and fees. The applicable laws of India govern these website terms, subject to any mandatory protections that apply to you. You retain any rights available under applicable law.',
  },
];

export default function TermsAndConditionsPage() {
  return (
    <PolicyPage
      policy={policy}
      description={description}
      sections={sections}
      contact={{
        title: 'Questions about these terms',
        text: 'Email us if you need clarification about the website terms or your quote or agreement.',
        subject: 'Terms and conditions question',
      }}
    />
  );
}
