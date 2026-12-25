import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { CLOUD_SCENARIOS, TRIAGE_SCENARIOS } from '@/data/profile';

export function ProjectsSection() {
  const [selectedTriageId, setSelectedTriageId] = useState(TRIAGE_SCENARIOS[0].id);
  const [selectedCloudId, setSelectedCloudId] = useState(CLOUD_SCENARIOS[0].id);

  const activeTriage =
    TRIAGE_SCENARIOS.find((item) => item.id === selectedTriageId) ?? TRIAGE_SCENARIOS[0];
  const activeCloud =
    CLOUD_SCENARIOS.find((item) => item.id === selectedCloudId) ?? CLOUD_SCENARIOS[0];

  const handleTabKeyDown = <T extends { id: string }>(
    e: React.KeyboardEvent,
    items: T[],
    currentId: string,
    setId: (id: string) => void,
    idPrefix: string
  ) => {
    const currentIndex = items.findIndex((item) => item.id === currentId);
    let nextIndex = currentIndex;

    if (e.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % items.length;
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + items.length) % items.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = items.length - 1;
    } else {
      return;
    }

    e.preventDefault();
    const nextItem = items[nextIndex];
    setId(nextItem.id);
    document.getElementById(`${idPrefix}${nextItem.id}`)?.focus();
  };

  return (
    <section className="section" id="projects" aria-labelledby="projects-heading">
      <div className="container">
        <div className="section-header section-header--split">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-index">02</span>
              <span className="eyebrow-rule" aria-hidden="true" />
              <span>Security Engineering Case Studies</span>
            </p>
            <h2 className="section-title" id="projects-heading">
              Interactive architecture from detection to containment.
            </h2>
          </div>
          <p className="section-lead">
            Selected academic and lab engineering systems built to reduce SOC analyst workload, automate MITRE ATT&amp;CK mapping, and detect real-time cloud attacks across AWS and Azure. Inspect simulated scenarios below.
          </p>
        </div>

        <div className="projects-stack">
          {/* Case Study 01: AI-Based SOC Alert Triage */}
          <article className="case-study" id="project-ai-triage" aria-labelledby="project-ai-triage-title">
            <div className="case-study-grid">
              <div className="case-study-narrative">
                <div>
                  <span className="case-study-index">Case Study 01 · AI Security Automation</span>
                  <h3 className="case-study-title" id="project-ai-triage-title">
                    AI-Based SOC Alert Triage &amp; Threat Prioritization System
                  </h3>
                  <p className="case-study-body">
                    Designed an AI-assisted security alert classification pipeline that ingests simulated SIEM logs, scores incident severity using machine learning and NLP, maps detections to MITRE ATT&amp;CK techniques, and generates structured analyst summaries to cut false-positive noise.
                  </p>
                  <ul className="case-study-points">
                    <li>
                      <Check size={15} aria-hidden="true" />
                      <span>Ingests multi-source simulated Splunk &amp; KQL telemetry into a normalized scoring pipeline.</span>
                    </li>
                    <li>
                      <Check size={15} aria-hidden="true" />
                      <span>Applies Scikit-learn &amp; NLP classification to separate critical intrusions from benign maintenance noise.</span>
                    </li>
                    <li>
                      <Check size={15} aria-hidden="true" />
                      <span>Outputs MITRE ATT&amp;CK tactic mapping and immediate containment guidance for SOC analysts.</span>
                    </li>
                  </ul>
                </div>

                <div className="stack-row" aria-label="Project technologies">
                  {['Python', 'Splunk (Simulated Logs)', 'MITRE ATT&CK', 'Scikit-learn', 'NLP', 'KQL'].map(
                    (tech) => (
                      <span key={tech} className="tech-pill">
                        {tech}
                      </span>
                    )
                  )}
                </div>
              </div>

              <div className="case-study-workbench" aria-label="Interactive AI Alert Triage Simulator">
                <div className="workbench-header">
                  <span className="workbench-label" id="triage-tablist-label">
                    Simulated Triage Inspector
                  </span>
                  <div
                    className="scenario-tabs"
                    role="tablist"
                    aria-labelledby="triage-tablist-label"
                  >
                    {TRIAGE_SCENARIOS.map((scenario, idx) => {
                      const isSelected = activeTriage.id === scenario.id;
                      return (
                        <button
                          key={scenario.id}
                          type="button"
                          role="tab"
                          id={`triage-tab-${scenario.id}`}
                          aria-selected={isSelected}
                          aria-controls="triage-tabpanel"
                          tabIndex={isSelected ? 0 : -1}
                          onClick={() => setSelectedTriageId(scenario.id)}
                          onKeyDown={(e) =>
                            handleTabKeyDown(
                              e,
                              TRIAGE_SCENARIOS,
                              scenario.id,
                              setSelectedTriageId,
                              'triage-tab-'
                            )
                          }
                          className={`scenario-tab ${isSelected ? 'scenario-tab--active' : ''}`}
                        >
                          0{idx + 1} · {scenario.severity}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div
                  id="triage-tabpanel"
                  role="tabpanel"
                  aria-labelledby={`triage-tab-${activeTriage.id}`}
                  style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
                >
                  <div className="telemetry-meta-bar">
                    <span style={{ color: 'var(--ink-primary)', fontWeight: 500 }}>
                      {activeTriage.title}
                    </span>
                    <span
                      className={`severity-badge ${
                        activeTriage.severity === 'Critical'
                          ? 'severity-badge--critical'
                          : activeTriage.severity === 'High'
                          ? 'severity-badge--high'
                          : 'severity-badge--suppressed'
                      }`}
                    >
                      {activeTriage.severity} · {activeTriage.confidence}
                    </span>
                  </div>

                  <div>
                    <p className="workbench-field-label" style={{ marginBottom: '0.45rem' }}>
                      Ingested Event · {activeTriage.source}
                    </p>
                    <pre className="code-block">
                      <code>{activeTriage.rawLog}</code>
                    </pre>
                  </div>

                  <div className="workbench-output-grid">
                    <div className="workbench-field">
                      <p className="workbench-field-label">MITRE ATT&amp;CK Mapping</p>
                      <p className="workbench-field-value" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
                        {activeTriage.mitreTechnique}
                      </p>
                      <p style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginTop: '0.2rem' }}>
                        {activeTriage.mitreTactic}
                      </p>
                    </div>
                    <div className="workbench-field">
                      <p className="workbench-field-label">AI Triage Summary</p>
                      <p className="workbench-field-value">{activeTriage.summary}</p>
                    </div>
                  </div>

                  <div className="workbench-action-box">
                    <p className="workbench-field-label">Recommended Analyst / SOAR Action</p>
                    <p className="workbench-field-value">{activeTriage.recommendedAction}</p>
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* Case Study 02: Multi-Cloud Security Monitoring & Attack Detection Lab */}
          <article className="case-study" id="project-cloud-lab" aria-labelledby="project-cloud-lab-title">
            <div className="case-study-grid">
              <div className="case-study-narrative">
                <div>
                  <span className="case-study-index">Case Study 02 · Multi-Cloud Detection Lab</span>
                  <h3 className="case-study-title" id="project-cloud-lab-title">
                    Cloud Security Monitoring &amp; Attack Detection Lab (AWS &amp; Azure)
                  </h3>
                  <p className="case-study-body">
                    Built an end-to-end multi-cloud security lab across AWS and Azure provisioned with Terraform to detect real-time cloud threats — including unauthorized access, IAM privilege escalation, and network misconfigurations — backed by Sentinel correlation rules and incident response workflows.
                  </p>
                  <ul className="case-study-points">
                    <li>
                      <Check size={15} aria-hidden="true" />
                      <span>Unified cloud-native telemetry from AWS GuardDuty, AWS Security Hub, and Azure Defender into Microsoft Sentinel.</span>
                    </li>
                    <li>
                      <Check size={15} aria-hidden="true" />
                      <span>Simulated realistic adversarial attack paths to validate detection coverage and alert fidelity.</span>
                    </li>
                    <li>
                      <Check size={15} aria-hidden="true" />
                      <span>Codified least-privilege IAM guardrails and continuous compliance checks using Terraform &amp; Linux tooling.</span>
                    </li>
                  </ul>
                </div>

                <div className="stack-row" aria-label="Project technologies">
                  {[
                    'AWS GuardDuty',
                    'AWS Security Hub',
                    'Azure Defender',
                    'Microsoft Sentinel',
                    'Terraform',
                    'Linux',
                    'IAM Policies',
                  ].map((tech) => (
                    <span key={tech} className="tech-pill">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="case-study-workbench" aria-label="Interactive Cloud Detection Lab Explorer">
                <div className="workbench-header">
                  <span className="workbench-label" id="cloud-tablist-label">
                    Attack Detection Scenarios
                  </span>
                  <div
                    className="scenario-tabs"
                    role="tablist"
                    aria-labelledby="cloud-tablist-label"
                  >
                    {CLOUD_SCENARIOS.map((scenario) => {
                      const isSelected = activeCloud.id === scenario.id;
                      return (
                        <button
                          key={scenario.id}
                          type="button"
                          role="tab"
                          id={`cloud-tab-${scenario.id}`}
                          aria-selected={isSelected}
                          aria-controls="cloud-tabpanel"
                          tabIndex={isSelected ? 0 : -1}
                          onClick={() => setSelectedCloudId(scenario.id)}
                          onKeyDown={(e) =>
                            handleTabKeyDown(
                              e,
                              CLOUD_SCENARIOS,
                              scenario.id,
                              setSelectedCloudId,
                              'cloud-tab-'
                            )
                          }
                          className={`scenario-tab ${isSelected ? 'scenario-tab--active' : ''}`}
                        >
                          {scenario.cloud}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div
                  id="cloud-tabpanel"
                  role="tabpanel"
                  aria-labelledby={`cloud-tab-${activeCloud.id}`}
                  style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
                >
                  <div className="telemetry-meta-bar">
                    <span style={{ color: 'var(--ink-primary)', fontWeight: 500 }}>
                      {activeCloud.title}
                    </span>
                    <span style={{ color: 'var(--accent-emerald-text)' }}>{activeCloud.mitreId}</span>
                  </div>

                  <div>
                    <p className="workbench-field-label" style={{ marginBottom: '0.45rem' }}>
                      Sentinel KQL Detection Rule · Pipeline: {activeCloud.telemetrySource}
                    </p>
                    <pre className="code-block">
                      <code>{activeCloud.detectionQuery}</code>
                    </pre>
                  </div>

                  <div className="workbench-output-grid">
                    <div className="workbench-field">
                      <p className="workbench-field-label">Automated Response Workflow</p>
                      <p className="workbench-field-value">{activeCloud.automatedResponse}</p>
                    </div>
                    <div className="workbench-field">
                      <p className="workbench-field-label">Lab Simulation Outcome</p>
                      <p className="workbench-field-value">{activeCloud.outcome}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
