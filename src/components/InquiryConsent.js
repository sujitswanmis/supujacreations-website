import Link from 'next/link';
import { useId } from 'react';
import { inquiryPolicies, policyAcceptanceField, policyAcceptanceVersion } from '../data/policies';
import {
  promotionalConsentField,
  promotionalConsentNotice,
} from '../data/promotionalConsent';

export default function InquiryConsent() {
  const acceptanceId = useId();
  const [terms, privacy] = inquiryPolicies;

  return (
    <div className="inquiry-consent">
      <div className="inquiry-consent-row">
        <input
          id={acceptanceId}
          type="checkbox"
          name={policyAcceptanceField}
          value={policyAcceptanceVersion}
          aria-labelledby={`${acceptanceId}-label`}
          required
        />
        <p id={`${acceptanceId}-label`}>
          <label htmlFor={acceptanceId}>I accept the</label>{' '}
          <Link href={terms.href} target="_blank" rel="noopener">{terms.title}</Link>
          {' and '}
          <Link href={privacy.href} target="_blank" rel="noopener">{privacy.title}</Link>.
          <span className="inquiry-consent-required" aria-hidden="true"> *</span>
        </p>
      </div>
      <label className="inquiry-consent-row">
        <input type="checkbox" name={promotionalConsentField} />
        <span>
          {promotionalConsentNotice}
          <span className="inquiry-consent-optional">Optional</span>
        </span>
      </label>
    </div>
  );
}
