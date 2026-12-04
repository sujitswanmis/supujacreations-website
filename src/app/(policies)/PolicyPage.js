import Link from 'next/link';
import { policies } from '../../data/policies';
import styles from './policies.module.css';

const contactEmail = 'sales@supujacreations.com';

export function policyMetadata(policy, description) {
  const title = `${policy.title} | SuPuja Creations`;

  return {
    title,
    description,
    alternates: { canonical: policy.href },
    openGraph: { title, description, url: policy.href, siteName: 'SuPuja Creations' },
    twitter: { card: 'summary', title, description },
  };
}

export default function PolicyPage({ policy, description, sections, contact }) {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className="gold-gradient-text">{policy.title}</h1>
        <p>{description}</p>
      </header>

      <div className={styles.layout}>
        <nav className={styles.navigation} aria-label="Website policies">
          <ul>
            {Object.values(policies).map(({ href, title }) => (
              <li key={href}>
                <Link href={href} aria-current={href === policy.href ? 'page' : undefined}>
                  {title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <article className={styles.article} aria-label={policy.title}>
          {sections.map(({ title, text }) => (
            <div key={title}>
              <h2>{title}</h2>
              <p>{text}</p>
            </div>
          ))}

          <div className={styles.contact}>
            <h2>{contact.title}</h2>
            <p>{contact.text}</p>
            <a href={`mailto:${contactEmail}?subject=${encodeURIComponent(contact.subject)}`}>
              {contactEmail}
            </a>
          </div>
        </article>
      </div>
    </div>
  );
}
