import React, { useState } from 'react';
import { SKILL_DOMAINS, SKILL_GROUPS, SkillDomainId } from '@/data/profile';

export function CapabilitiesSection() {
  const [activeDomain, setActiveDomain] = useState<SkillDomainId>('all');

  const filteredGroups =
    activeDomain === 'all'
      ? SKILL_GROUPS
      : SKILL_GROUPS.filter((group) => group.domain === activeDomain);

  const handleFilterKeyDown = (e: React.KeyboardEvent, currentId: SkillDomainId) => {
    const currentIndex = SKILL_DOMAINS.findIndex((d) => d.id === currentId);
    let nextIndex = currentIndex;

    if (e.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % SKILL_DOMAINS.length;
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + SKILL_DOMAINS.length) % SKILL_DOMAINS.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = SKILL_DOMAINS.length - 1;
    } else {
      return;
    }

    e.preventDefault();
    const nextDomain = SKILL_DOMAINS[nextIndex];
    setActiveDomain(nextDomain.id);
    document.getElementById(`skill-filter-${nextDomain.id}`)?.focus();
  };

  return (
    <section className="section" id="capabilities" aria-labelledby="capabilities-heading">
      <div className="container">
        <div className="section-header section-header--split">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-index">03</span>
              <span className="eyebrow-rule" aria-hidden="true" />
              <span>Technical Arsenal</span>
            </p>
            <h2 className="section-title" id="capabilities-heading">
              Full-spectrum security engineering stack.
            </h2>
          </div>
          <p className="section-lead">
            Hands-on fluency across SIEM/SOAR platforms, cloud-native defense, endpoint detection, DevSecOps pipelines, AI-assisted SOC tooling, and U.S. DoD financial &amp; compliance systems.
          </p>
        </div>

        <div className="filter-bar" role="tablist" aria-label="Filter capabilities by domain">
          {SKILL_DOMAINS.map((domain) => {
            const isSelected = activeDomain === domain.id;
            return (
              <button
                key={domain.id}
                type="button"
                role="tab"
                id={`skill-filter-${domain.id}`}
                aria-selected={isSelected}
                aria-controls="skills-matrix"
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setActiveDomain(domain.id)}
                onKeyDown={(e) => handleFilterKeyDown(e, domain.id)}
                className={`filter-tab ${isSelected ? 'filter-tab--active' : ''}`}
              >
                {domain.label}
              </button>
            );
          })}
        </div>

        <div
          className="skills-matrix"
          id="skills-matrix"
          role="tabpanel"
          aria-labelledby={`skill-filter-${activeDomain}`}
        >
          {filteredGroups.map((group) => (
            <div key={group.id} className="skill-cell">
              <div className="skill-cell-header">
                <h3 className="skill-cell-title">{group.category}</h3>
                <span className="skill-cell-count" aria-label={`${group.items.length} technologies`}>
                  {String(group.items.length).padStart(2, '0')}
                </span>
              </div>
              <div className="skill-items-wrap">
                {group.items.map((item) => (
                  <span key={item} className="skill-tag">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
