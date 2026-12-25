import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowUpRight, Download, Github, Linkedin, Mail } from 'lucide-react';
import { KEY_METRICS, PROFILE } from '@/data/profile';

export function Hero() {
  const scrollToSection = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section className="hero" id="overview" aria-label="Introduction">
      <div className="container">
        <div className="hero-grid">
          <div className="reveal">
            <p className="hero-kicker">
              <span>{PROFILE.title}</span>
              <span className="hero-kicker-sep" aria-hidden="true">/</span>
              <span className="hero-kicker-clearance">Tier 3 DoD Cleared</span>
              <span className="hero-kicker-sep" aria-hidden="true">/</span>
              <span>U.S. Army Reserve 36B</span>
            </p>

            <h1 className="hero-headline">{PROFILE.headline}</h1>

            <p className="hero-subheadline">{PROFILE.subheadline}</p>

            <div className="hero-cta-row">
              <a
                href="#projects"
                id="hero-cta-projects"
                onClick={(e) => scrollToSection(e, 'projects')}
                className="btn btn-primary"
              >
                <span>Explore Security Work</span>
                <ArrowDownRight size={16} aria-hidden="true" />
              </a>

              <Link to="/resume" id="hero-cta-resume" className="btn btn-secondary">
                <span>View Resume</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>

              <a
                href={PROFILE.resumeDocxUrl}
                download
                id="hero-cta-download-resume"
                className="btn btn-ghost"
              >
                <Download size={15} aria-hidden="true" />
                <span>Download .DOCX</span>
              </a>
            </div>

            <div className="hero-meta-links">
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hero-meta-link"
                id="hero-linkedin-link"
              >
                <Linkedin size={14} aria-hidden="true" />
                <span>LinkedIn</span>
              </a>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="hero-meta-link"
                id="hero-github-link"
              >
                <Github size={14} aria-hidden="true" />
                <span>GitHub</span>
              </a>
              <a
                href={`mailto:${PROFILE.email}`}
                className="hero-meta-link"
                id="hero-email-link"
              >
                <Mail size={14} aria-hidden="true" />
                <span>{PROFILE.email}</span>
              </a>
            </div>
          </div>

          <figure className="hero-visual-frame reveal reveal-delay-1">
            <div className="hero-visual-img-wrap">
              <img
                src="/images/hero-monolith.jpg"
                alt="Architectural dark obsidian and titanium geometric monoliths representing layered enterprise defense"
                className="hero-visual-img"
              />
              <div className="hero-visual-vignette" aria-hidden="true" />
            </div>
            <figcaption className="hero-visual-caption">
              <span>
                <strong>DEFENSE ARCHITECTURE</strong> · SIEM · SOAR · CLOUD · EDR
              </span>
              <span>PHOENIX, AZ · USA</span>
            </figcaption>
          </figure>
        </div>

        <div className="metrics-ledger reveal reveal-delay-2" aria-label="Verified operational impact">
          {KEY_METRICS.map((metric, idx) => (
            <div key={metric.label} className="metric-cell">
              <span
                className={`metric-value ${
                  idx === 1 || idx === 2
                    ? 'metric-value--emerald'
                    : idx === 3
                    ? 'metric-value--brass'
                    : ''
                }`}
              >
                {metric.value}
              </span>
              <span className="metric-label">{metric.label}</span>
              <span className="metric-detail">{metric.detail}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
