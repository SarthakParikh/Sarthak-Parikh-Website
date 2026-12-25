import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { PROFILE } from '@/data/profile';

interface ContactSectionProps {
  preselectedSubject?: string;
}

export function ContactSection({ preselectedSubject }: ContactSectionProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [draftStatus, setDraftStatus] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedSubject) {
      setSubject(`Inquiry: ${preselectedSubject}`);
    }
  }, [preselectedSubject]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mailSubject = encodeURIComponent(
      subject.trim() || `Cybersecurity Inquiry from ${name.trim() || 'Website Visitor'}`
    );
    const mailBody = encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`
    );
    window.location.href = `mailto:${PROFILE.email}?subject=${mailSubject}&body=${mailBody}`;
    setDraftStatus('Opened your email client with a pre-filled message to Sarthak.');
  };

  return (
    <section className="section" id="contact" aria-labelledby="contact-heading">
      <div className="container">
        <div className="contact-grid">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-index">06</span>
              <span className="eyebrow-rule" aria-hidden="true" />
              <span>Direct Contact &amp; Inquiries</span>
            </p>
            <h2 className="section-title" id="contact-heading">
              Open to Cyber Security Engineering, Cleared Defense &amp; Consulting engagements.
            </h2>
            <p className="section-lead" style={{ marginTop: '1.1rem' }}>
              Available for full-time security engineering and DoD-cleared roles, as well as freelance compliance, security auditing, advisory consulting, software testing, UAT, and scenario-based testing engagements.
            </p>

            <div className="contact-channels">
              <div className="contact-row">
                <span className="contact-row-label">Email</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <a
                    href={`mailto:${PROFILE.email}`}
                    id="contact-email-link"
                    className="contact-row-value"
                  >
                    <span>{PROFILE.email}</span>
                  </a>
                  <button
                    type="button"
                    id="copy-email-button"
                    onClick={handleCopyEmail}
                    className="btn btn-ghost"
                    style={{ padding: '0.35rem 0.6rem', fontSize: '0.78rem', fontFamily: 'var(--font-mono)' }}
                    aria-label="Copy email address p.sarthak.j@gmail.com"
                  >
                    {copiedEmail ? (
                      <>
                        <Check size={13} aria-hidden="true" style={{ color: 'var(--accent-emerald-text)' }} />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={13} aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                  <span className="sr-only" role="status" aria-live="polite">
                    {copiedEmail ? 'Email address copied to clipboard.' : ''}
                  </span>
                </div>
              </div>

              <div className="contact-row">
                <span className="contact-row-label">Phone</span>
                <a href={PROFILE.phoneHref} id="contact-phone-link" className="contact-row-value">
                  <span>{PROFILE.phone}</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>

              <div className="contact-row">
                <span className="contact-row-label">LinkedIn</span>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  id="contact-linkedin-link"
                  className="contact-row-value"
                >
                  <span>linkedin.com/in/sarthakparikh</span>
                  <span className="sr-only"> (opens in new tab)</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>

              <div className="contact-row">
                <span className="contact-row-label">GitHub</span>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  id="contact-github-link"
                  className="contact-row-value"
                >
                  <span>github.com/SarthakParikh</span>
                  <span className="sr-only"> (opens in new tab)</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>

              <div className="contact-row">
                <span className="contact-row-label">Location</span>
                <span className="contact-row-value" style={{ color: 'var(--ink-secondary)' }}>
                  {PROFILE.location}
                </span>
              </div>
            </div>
          </div>

          <div className="contact-form-panel">
            <h3 className="credential-eyebrow" style={{ marginBottom: '1.25rem' }}>
              Send a Direct Note
            </h3>
            <form onSubmit={handleSubmit} className="form-grid" id="contact-form">
              <div className="form-grid form-grid--two">
                <div className="form-field">
                  <label htmlFor="contact-name" className="form-label">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="form-input"
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="contact-email" className="form-label">
                    Work Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@company.com"
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="contact-subject" className="form-label">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Security Engineering Opportunity"
                  className="form-input"
                />
              </div>

              <div className="form-field">
                <label htmlFor="contact-message" className="form-label">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share role details, team scope, or questions..."
                  className="form-textarea"
                />
              </div>

              <div className="form-actions">
                <span className="form-note" role="status" aria-live="polite">
                  {draftStatus ?? 'Composes a direct email to p.sarthak.j@gmail.com.'}
                </span>
                <button type="submit" id="contact-submit-btn" className="btn btn-primary">
                  <Mail size={15} aria-hidden="true" />
                  <span>Compose Email</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
