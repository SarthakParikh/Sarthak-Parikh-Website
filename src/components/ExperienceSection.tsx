import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { EXPERIENCES, PROFILE } from '@/data/profile';

export function ExperienceSection() {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    'army-reserve': true,
    meta: true,
    infosys: false,
  });

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section className="section" id="experience" aria-labelledby="experience-heading">
      <div className="container">
        <div className="experience-layout">
          <aside className="experience-aside">
            <div>
              <p className="eyebrow">
                <span className="eyebrow-index">01</span>
                <span className="eyebrow-rule" aria-hidden="true" />
                <span>Career Trajectory</span>
              </p>
              <h2 className="section-title" id="experience-heading">
                Production defense across global scale and DoD standards.
              </h2>
              <p className="section-lead" style={{ marginTop: '1.15rem' }}>
                Nearly four years engineering detection pipelines, automating incident containment, and securing cloud &amp; endpoint fleets from Tier-2/3 SOC operations to Meta and U.S. Army Reserve service.
              </p>
            </div>

            <div className="clearance-dossier" id="clearance-callout">
              <p className="clearance-label">Security Clearance &amp; Service</p>
              <h3 className="clearance-title">{PROFILE.clearance.status}</h3>
              <p className="clearance-sub">
                {PROFILE.clearance.detail}. Serving in the {PROFILE.clearance.service} with hands-on training in GFEBS, MILPAY, and DDS.
              </p>
            </div>
          </aside>

          <div className="experience-list">
            {EXPERIENCES.map((exp) => {
              const isExpanded = Boolean(expandedIds[exp.id]);
              const visibleHighlights = isExpanded ? exp.highlights : exp.highlights.slice(0, 4);
              const hasMore = exp.highlights.length > 4;

              return (
                <article key={exp.id} className="experience-item" id={`exp-${exp.id}`}>
                  <div className="experience-meta-row">
                    <span className="experience-period">
                      <span className="experience-index">{exp.index}</span>
                      <span>{exp.period}</span>
                    </span>
                    {exp.badge && (
                      <span
                        className={`experience-tag ${
                          exp.accent === 'brass' ? 'experience-tag--brass' : ''
                        }`}
                      >
                        {exp.badge}
                      </span>
                    )}
                  </div>

                  <h3 className="experience-role-heading">{exp.role}</h3>

                  <div className="experience-org-row">
                    <span className="experience-org">{exp.organization}</span>
                    <span aria-hidden="true">·</span>
                    <span>{exp.location}</span>
                  </div>

                  <p className="experience-summary">{exp.summary}</p>

                  {exp.impactMetrics && (
                    <div className="experience-impact-strip">
                      {exp.impactMetrics.map((metric) => (
                        <span key={metric} className="impact-chip">
                          {metric}
                        </span>
                      ))}
                    </div>
                  )}

                  <ul className="experience-bullets">
                    {visibleHighlights.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>

                  {hasMore && (
                    <button
                      type="button"
                      id={`toggle-exp-${exp.id}`}
                      className="experience-toggle-btn"
                      onClick={() => toggleExpand(exp.id)}
                      aria-expanded={isExpanded}
                    >
                      {isExpanded ? (
                        <>
                          <span>Show fewer details</span>
                          <ChevronUp size={15} aria-hidden="true" />
                        </>
                      ) : (
                        <>
                          <span>Show all {exp.highlights.length} responsibilities</span>
                          <ChevronDown size={15} aria-hidden="true" />
                        </>
                      )}
                    </button>
                  )}

                  <div className="stack-row" aria-label="Technologies used">
                    {exp.stack.map((tech) => (
                      <span key={tech} className="tech-pill">
                        {tech}
                      </span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
