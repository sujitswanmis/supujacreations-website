import PolicyPage, { policyMetadata } from '../PolicyPage';
import { policies } from '../../../data/policies';

const policy = policies.cancellation;
const description = 'How to cancel or reschedule a booking, request a project cancellation, or stop a subscription renewal.';

export const metadata = policyMetadata(policy, description);

const sections = [
  {
    title: 'Demos and consultations',
    text: 'To cancel or reschedule a demo or consultation, reply to the booking correspondence or email us with the scheduled date and time. For a paid consultation, check the cancellation terms provided when you booked.',
  },
  {
    title: 'Custom projects and services',
    text: 'Check your accepted proposal or service agreement for any notice period, milestone fees, and refund terms. When reviewing your request, we consider the work completed and any agreed third-party costs in accordance with those terms and applicable law.',
  },
  {
    title: 'SPC Workspace subscriptions',
    text: 'To stop a renewal, send your request using the notice period and process in your subscription terms. Those terms specify when access ends, how charges for the current billing period are handled, and any options for exporting your data. Contact us before access ends if you need help with an export.',
  },
  {
    title: 'Refund requests',
    text: 'Include the relevant invoice or transaction reference and the reason for the request. We assess refund eligibility under the applicable booking, project, or subscription terms and applicable law. If a refund is approved, we will confirm the amount, payment method, and expected timing in writing.',
  },
];

export default function CancellationPolicyPage() {
  return (
    <PolicyPage
      policy={policy}
      description={description}
      sections={sections}
      contact={{
        title: 'Send a cancellation request',
        text: 'Include your name or company, the booking or invoice reference, and the date you want the cancellation to take effect.',
        subject: 'Cancellation request',
      }}
    />
  );
}
