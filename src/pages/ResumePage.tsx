import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Download, Printer } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CERTIFICATIONS, EDUCATION, EXPERIENCES, PROFILE, SKILL_GROUPS } from '@/data/profile';

const ResumePage = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
  }, []);

  return (
    <div className="page-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="resume-page">
        <div className="container" style={{ maxWidth: '940px' }}>
          <div className="resume-toolbar">
            <Link to="/" id="resume-back-home" className="btn btn-ghost">
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Back to Portfolio</span>
            </Link>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
              <button
                type="button"
                id="resume-print-button"
                onClick={() => window.print()}
                className="btn btn-secondary"
              >
                <Printer size={15} aria-hidden="true" />
                <span>Print / Save PDF</span>
              </button>
              <a
                href={PROFILE.resumeDocxUrl}
                download
                id="resume-download-docx"
                className="btn btn-primary"
              >
                <Download size={15} aria-hidden="true" />
                <span>Download .DOCX</span>
              </a>
            </div>
          </div>

          <article className="resume-sheet" aria-label="Sarthak Parikh Cybersecurity Resume">
            <header className="resume-header">
              <h1 className="resume-name">{PROFILE.name}</h1>
              <p style={{ fontSize: '1.05rem', color: 'var(--ink-secondary)', fontWeight: 500 }}>
                {PROFILE.title} · {PROFILE.clearance.status} ({PROFILE.clearance.detail})
              </p>
              <div className="resume-contact-line">
                <span>{PROFILE.phone}</span>
                <span>{PROFILE.email}</span>
                <span>{PROFILE.location}</span>
                <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">
                  linkedin.com/in/sarthakparikh
                </a>
                <a href={PROFILE.github} target="_blank" rel="noopener noreferrer">
                  github.com/SarthakParikh
                </a>
              </div>
            </header>

            <section className="resume-section">
              <h2 className="resume-section-heading">Professional Summary</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {PROFILE.summaryParagraphs.map((para) => (
                  <p key={para} className="section-lead" style={{ maxWidth: 'none', fontSize: '0.95rem' }}>
                    {para}
                  </p>
                ))}
              </div>
            </section>

            <section className="resume-section">
              <h2 className="resume-section-heading">Professional Experience</h2>
              <div className="experience-list">
                {EXPERIENCES.map((exp) => (
                  <div key={exp.id} className="experience-item" style={{ paddingBlock: '1.35rem' }}>
                    <div className="experience-meta-row" style={{ marginBottom: '0.4rem' }}>
                      <h3 className="experience-role-heading" style={{ fontSize: '1.15rem' }}>
                        {exp.organization} — {exp.role}
                      </h3>
                      <span className="experience-period">{exp.period}</span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--ink-muted)', marginBottom: '0.65rem' }}>
                      {exp.location}
                    </p>
                    <ul className="experience-bullets" style={{ marginTop: '0.5rem' }}>
                      {exp.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section className="resume-section">
              <h2 className="resume-section-heading">Security Engineering Projects</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
                <div>
                  <h3 className="experience-role-heading" style={{ fontSize: '1.1rem' }}>
                    AI-Based SOC Alert Triage &amp; Threat Prioritization System
                  </h3>
                  <p className="experience-summary" style={{ marginTop: '0.45rem', fontSize: '0.92rem' }}>
                    Designed an AI-assisted security alert classification system to reduce SOC analyst workload by automatically prioritizing and summarizing security alerts. Integrated simulated SIEM logs and applied machine learning techniques to classify alerts by severity and MITRE ATT&amp;CK mapping, reducing false-positive noise.
                  </p>
                  <p style={{ marginTop: '0.4rem', fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                    Stack: Python · Splunk (Simulated Logs) · MITRE ATT&amp;CK · Scikit-learn · NLP · KQL
                  </p>
                </div>

                <div>
                  <h3 className="experience-role-heading" style={{ fontSize: '1.1rem' }}>
                    Cloud Security Monitoring &amp; Attack Detection Lab (AWS &amp; Azure)
                  </h3>
                  <p className="experience-summary" style={{ marginTop: '0.45rem', fontSize: '0.92rem' }}>
                    Built a multi-cloud security monitoring environment across AWS and Azure to detect real-time threats including unauthorized access, privilege escalation, and misconfigurations. Simulated attack scenarios and implemented detection rules for incident alerting and response workflows.
                  </p>
                  <p style={{ marginTop: '0.4rem', fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                    Stack: AWS GuardDuty · AWS Security Hub · Azure Defender · Microsoft Sentinel · Terraform · Linux · IAM Policies
                  </p>
                </div>
              </div>
            </section>

            <section className="resume-section">
              <h2 className="resume-section-heading">Technical Skills</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.85rem 1.75rem' }}>
                {SKILL_GROUPS.map((group) => (
                  <div key={group.id}>
                    <p style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--ink-primary)' }}>
                      {group.category}
                    </p>
                    <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', marginTop: '0.15rem' }}>
                      {group.items.join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="resume-section">
              <h2 className="resume-section-heading">Education &amp; Certifications</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.75rem' }}>
                <div>
                  <h3 className="education-degree" style={{ fontSize: '1.1rem' }}>
                    {EDUCATION.degree}
                  </h3>
                  <p className="education-school" style={{ fontSize: '0.94rem' }}>
                    {EDUCATION.institution}
                  </p>
                  <p className="education-meta">{EDUCATION.period}</p>
                </div>
                <div>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {CERTIFICATIONS.map((cert) => (
                      <li key={cert.title} style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                        • {cert.title}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          </article>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ResumePage;
