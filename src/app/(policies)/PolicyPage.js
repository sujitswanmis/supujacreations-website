import Link from 'next/link';
import {
  policies,
  policyAcceptanceVersion,
  policyLastUpdated,
  policyDateModifiedIso,
  policyContact,
} from '../../data/policies';
import styles from './policies.module.css';

export function policyMetadata(policy, description) {
  const title = `${policy.title} | SuPuja Creations`;
  const url = `${policyContact.website}${policy.href}`;

  return {
    title,
    description,
    alternates: { canonical: policy.href },
    openGraph: {
      title,
      description,
      url,
      siteName: 'SuPuja Creations',
      locale: 'en_IN',
      type: 'website',
      images: [
        {
          url: '/supuja-logo.png',
          width: 800,
          height: 600,
          alt: `${policy.title} — SuPuja Creations`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/supuja-logo.png'],
    },
  };
}

export default function PolicyPage({
  policy,
  description,
  badgeLabel = 'Legal & Compliance',
  highlights = [],
  sections = [],
  contact,
}) {
  const pageJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `${policy.title} | SuPuja Creations`,
    description,
    url: `${policyContact.website}${policy.href}`,
    dateModified: policyDateModifiedIso,
    inLanguage: 'en-IN',
    publisher: {
      '@type': 'Organization',
      name: 'SuPuja Creations',
      url: policyContact.website,
      email: policyContact.email,
      telephone: '+91-9988119276',
    },
  };

  const whatsappUrl = `${policyContact.whatsappHref}?text=${encodeURIComponent(
    `Hello SuPuja Creations, I have a question regarding your ${policy.title}.`
  )}`;

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd) }}
      />

      <header className={styles.header}>
        <div className={styles.badge}>
          <span>{badgeLabel}</span>
          <span>•</span>
          <span>Version {policyAcceptanceVersion}</span>
        </div>
        <h1 className="gold-gradient-text">{policy.title}</h1>
        <p>{description}</p>

        <div className={styles.metaBar}>
          <span className={styles.metaPill}>
            Last Updated: <strong>{policyLastUpdated}</strong>
          </span>
          <span className={styles.metaPill}>
            Status: <strong>Active &amp; Effective Immediately</strong>
          </span>
          <span className={styles.metaPill}>
            Scope: <strong>supujacreations.com &amp; SPC Workspace</strong>
          </span>
        </div>
      </header>

      {highlights.length > 0 && (
        <section className={styles.highlightsGrid} aria-label={`${policy.title} key highlights`}>
          {highlights.map((item) => (
            <div key={item.label} className={styles.highlightCard}>
              <div className={styles.highlightLabel}>{item.label}</div>
              <div className={styles.highlightValue}>{item.value}</div>
              {item.detail && <div className={styles.highlightDetail}>{item.detail}</div>}
            </div>
          ))}
        </section>
      )}

      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <nav className={styles.navigation} aria-label="Website policies">
            <div className={styles.sidebarHeading}>All Policies</div>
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

          {sections.length > 0 && (
            <nav className={styles.toc} aria-label="On this page">
              <div className={styles.sidebarHeading}>On This Page</div>
              <ul>
                {sections.map((section, idx) => {
                  const num = String(idx + 1).padStart(2, '0');
                  return (
                    <li key={section.id}>
                      <a href={`#${section.id}`}>
                        <span className={styles.tocNum}>{num}</span>
                        <span>{section.title}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}
        </aside>

        <article className={styles.article} aria-label={policy.title}>
          {sections.map((section, idx) => {
            const num = String(idx + 1).padStart(2, '0');
            return (
              <section key={section.id} id={section.id} className={styles.sectionBlock}>
                <div className={styles.sectionHeading}>
                  <span className={styles.sectionNum}>{num}</span>
                  <h2>{section.title}</h2>
                </div>

                {section.text && <p>{section.text}</p>}

                {Array.isArray(section.bullets) && section.bullets.length > 0 && (
                  <ul className={styles.bulletList}>
                    {section.bullets.map((bullet, bIdx) => (
                      <li key={bIdx}>{bullet}</li>
                    ))}
                  </ul>
                )}

                {section.callout && (
                  <div className={styles.callout}>
                    {section.callout.title && <strong>{section.callout.title}: </strong>}
                    <span>{section.callout.text}</span>
                  </div>
                )}
              </section>
            );
          })}

          <div className={styles.contactBox} id="contact-desk">
            <div className={styles.contactCard}>
              <h2>{contact.title}</h2>
              <p>{contact.text}</p>

              <div className={styles.contactActions}>
                <a
                  href={`mailto:${policyContact.email}?subject=${encodeURIComponent(contact.subject)}`}
                  className={`${styles.contactLink} ${styles.contactLinkPrimary}`}
                >
                  {policyContact.email}
                </a>
                <a href={policyContact.phoneHref} className={styles.contactLink}>
                  Call {policyContact.phoneDisplay}
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.contactLink}
                >
                  WhatsApp Support
                </a>
              </div>

              <div className={styles.contactMeta}>
                {contact.sla && (
                  <span>
                    Response SLA: <strong>{contact.sla}</strong>
                  </span>
                )}
                <span>
                  Location: <strong>{policyContact.location}</strong>
                </span>
                <span>
                  Official Portal: <strong>app.supujacreations.com</strong>
                </span>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
