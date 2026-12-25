import React, { useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import {
  FREELANCE_SERVICES,
  SERVICE_CATEGORIES,
  ServiceCategoryId,
} from '@/data/profile';

interface ServicesSectionProps {
  onInquireService?: (serviceTitle: string) => void;
}

export function ServicesSection({ onInquireService }: ServicesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ServiceCategoryId>('all');

  const visibleServices =
    activeCategory === 'all'
      ? FREELANCE_SERVICES
      : FREELANCE_SERVICES.filter((item) => item.category === activeCategory);

  const handleCategoryKeyDown = (e: React.KeyboardEvent, current: ServiceCategoryId) => {
    if (e.repeat) return;
    const idx = SERVICE_CATEGORIES.findIndex((c) => c.id === current);
    let nextIdx = idx;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % SERVICE_CATEGORIES.length;
    else if (e.key === 'ArrowLeft')
      nextIdx = (idx - 1 + SERVICE_CATEGORIES.length) % SERVICE_CATEGORIES.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = SERVICE_CATEGORIES.length - 1;
    else return;

    e.preventDefault();
    e.stopPropagation();
    const next = SERVICE_CATEGORIES[nextIdx];
    setActiveCategory(next.id);
    requestAnimationFrame(() => {
      document.getElementById(`service-filter-${next.id}`)?.focus();
    });
  };

  const handleInquireClick = (serviceTitle: string) => {
    onInquireService?.(serviceTitle);
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setTimeout(() => {
      document.getElementById('contact-name')?.focus();
    }, 350);
  };

  return (
    <section className="section" id="services" aria-labelledby="services-heading">
      <div className="container">
        <div className="section-header section-header--split">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-index">04</span>
              <span className="eyebrow-rule" aria-hidden="true" />
              <span>Freelance &amp; Consulting Services</span>
            </p>
            <h2 className="section-title" id="services-heading">
              Independent compliance, auditing, advisory &amp; testing engagements.
            </h2>
          </div>
          <p className="section-lead">
            Available for select freelance and consulting engagements helping organizations prepare for security audits, harden cloud &amp; SOC operations, and validate production software through structured QA, UAT, and scenario-based testing.
          </p>
        </div>

        <div className="filter-bar" role="tablist" aria-label="Filter freelance services by practice area">
          {SERVICE_CATEGORIES.map((category) => {
            const isSelected = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                id={`service-filter-${category.id}`}
                aria-selected={isSelected}
                aria-controls="services-grid-panel"
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setActiveCategory(category.id)}
                onKeyDown={(e) => handleCategoryKeyDown(e, category.id)}
                className={`filter-tab ${isSelected ? 'filter-tab--active' : ''}`}
              >
                {category.label}
              </button>
            );
          })}
        </div>

        <div
          id="services-grid-panel"
          role="tabpanel"
          aria-labelledby={`service-filter-${activeCategory}`}
          className="services-grid"
        >
          {visibleServices.map((service) => (
            <article key={service.id} className="service-card" id={`service-${service.id}`}>
              <div>
                <div className="service-card-meta">
                  <span className="eyebrow-index">{service.index}</span>
                  <span
                    className={`experience-tag ${
                      service.accent === 'brass' ? 'experience-tag--brass' : ''
                    }`}
                  >
                    {service.categoryLabel}
                  </span>
                </div>

                <h3 className="service-card-title">{service.title}</h3>
                <p className="service-card-summary">{service.summary}</p>

                <ul className="case-study-points service-deliverables">
                  {service.deliverables.map((point) => (
                    <li key={point}>
                      <Check size={15} aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="service-card-footer">
                <button
                  type="button"
                  id={`inquire-${service.id}`}
                  onClick={() => handleInquireClick(service.title)}
                  aria-label={`Inquire about ${service.title}`}
                  className="service-inquire-btn"
                >
                  <span>Request Engagement</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>

        <div className="advisory-callout" id="advisory-callout">
          <div>
            <p className="clearance-label" style={{ color: 'var(--accent-emerald-text)' }}>
              Flexible Engagement Models
            </p>
            <h3 className="clearance-title" style={{ fontSize: '1.15rem' }}>
              Project-based audits, release UAT sprints, or ongoing security advisory.
            </h3>
            <p className="clearance-sub" style={{ maxWidth: '64ch' }}>
              Whether you need pre-audit ISO 27001 / NIST / SOC 2 readiness, SIEM/cloud consulting, or rigorous pre-release software and scenario testing, every engagement delivers clear documentation and actionable remediation steps.
            </p>
          </div>
          <button
            type="button"
            id="advisory-request-btn"
            onClick={() => handleInquireClick('Consulting & Freelance Engagement')}
            className="btn btn-primary"
          >
            <span>Request a Consultation</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
