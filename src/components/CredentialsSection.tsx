import React from 'react';
import { CERTIFICATIONS, EDUCATION, PROFILE } from '@/data/profile';

export function CredentialsSection() {
  return (
    <section className="section" id="credentials" aria-labelledby="credentials-heading">
      <div className="container">
        <div className="section-header section-header--split">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-index">05</span>
              <span className="eyebrow-rule" aria-hidden="true" />
              <span>Credentials &amp; Readiness</span>
            </p>
            <h2 className="section-title" id="credentials-heading">
              Academic foundation, clearance, and certifications.
            </h2>
          </div>
          <p className="section-lead">
            Graduate-level computer science training paired with verified cloud &amp; cybersecurity credentials and an active U.S. Government Security Clearance.
          </p>
        </div>

        <div className="credentials-grid">
          <div className="credential-panel" id="education-panel">
            <p className="credential-eyebrow">Graduate Education</p>
            <h3 className="education-degree">{EDUCATION.degree}</h3>
            <p className="education-school">{EDUCATION.institution}</p>
            <p className="education-meta">
              {EDUCATION.period} · {EDUCATION.location}
            </p>

            <div className="clearance-block">
              <p className="credential-eyebrow" style={{ color: 'var(--accent-brass-text)' }}>
                U.S. Government Security Clearance
              </p>
              <h3 className="clearance-title">{PROFILE.clearance.status}</h3>
              <p className="clearance-sub">
                {PROFILE.clearance.detail}. Active service in the {PROFILE.clearance.service}.
              </p>
            </div>
          </div>

          <div className="credential-panel" id="certifications-panel">
            <p className="credential-eyebrow">Certifications &amp; Training</p>
            <ul className="cert-list">
              {CERTIFICATIONS.map((cert) => (
                <li key={cert.title} className="cert-item">
                  <div>
                    <h3 className="cert-title">{cert.title}</h3>
                    <p className="cert-issuer">{cert.issuer}</p>
                  </div>
                  <span className="cert-area">{cert.area}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
