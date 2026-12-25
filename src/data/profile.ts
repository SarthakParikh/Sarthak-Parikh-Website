export interface MetricItem {
  value: string;
  label: string;
  detail: string;
}

export interface ExperienceItem {
  id: string;
  index: string;
  organization: string;
  role: string;
  period: string;
  location: string;
  badge?: string;
  accent?: 'emerald' | 'brass';
  summary: string;
  highlights: string[];
  impactMetrics?: string[];
  stack: string[];
}

export interface TriageScenario {
  id: string;
  title: string;
  source: string;
  rawLog: string;
  severity: 'Critical' | 'High' | 'Suppressed';
  confidence: string;
  mitreTactic: string;
  mitreTechnique: string;
  summary: string;
  recommendedAction: string;
}

export interface CloudScenario {
  id: string;
  title: string;
  cloud: 'AWS' | 'Azure' | 'Multi-Cloud';
  telemetrySource: string;
  detectionQuery: string;
  mitreId: string;
  automatedResponse: string;
  outcome: string;
}

export interface SkillGroup {
  id: string;
  domain: 'soc' | 'cloud-net' | 'devsecops' | 'ai-dod';
  category: string;
  items: string[];
}

export interface CertificationItem {
  title: string;
  issuer: string;
  area: string;
}

export type ServiceCategoryId = 'all' | 'advisory' | 'testing';

export interface FreelanceService {
  id: string;
  index: string;
  category: Exclude<ServiceCategoryId, 'all'>;
  categoryLabel: string;
  title: string;
  summary: string;
  deliverables: string[];
  accent: 'emerald' | 'brass';
}

export const PROFILE = {
  name: 'Sarthak Parikh',
  title: 'Cyber Security Engineer',
  headline: 'Engineering resilient detection and response at enterprise scale.',
  subheadline:
    'Cyber Security Engineer with nearly 4 years of experience across enterprise SOC operations, SIEM/SOAR engineering, cloud security, and DoD-aligned environments — defending 200K+ endpoints with measurable reductions in response time and alert fatigue.',
  location: 'Phoenix, AZ',
  email: 'p.sarthak.j@gmail.com',
  phone: '+1 (609) 223-5648',
  phoneHref: 'tel:+16092235648',
  github: 'https://github.com/SarthakParikh',
  linkedin: 'https://www.linkedin.com/in/sarthakparikh/',
  resumeDocxUrl: '/Sarthak_Parikh_Cybersecurity_Resume.docx',
  clearance: {
    status: 'Active U.S. Government Security Clearance',
    detail: 'Favorable Tier 3 DoD Determination',
    service: 'U.S. Army Reserve — MOS 36B (Financial Management Technician)',
  },
  summaryParagraphs: [
    'Cyber Security Engineer with nearly 4 years of experience in enterprise SOC operations, cloud security, and DoD-aligned environments. Skilled in SIEM/SOAR engineering, threat hunting, and incident response across large-scale infrastructures exceeding 200K+ endpoints.',
    'Proven impact reducing MTTR by 40% and improving detection accuracy by 35% using MITRE ATT&CK-based engineering, Cortex XSOAR automation, and AI-assisted LLM triage workflows across Splunk, Microsoft Sentinel, QRadar, CrowdStrike, and Microsoft Defender.',
  ],
};

export const KEY_METRICS: MetricItem[] = [
  {
    value: '200K+',
    label: 'Endpoints Defended',
    detail: 'Real-time threat hunting across CrowdStrike Falcon & Defender',
  },
  {
    value: '40%',
    label: 'MTTR Reduction',
    detail: 'Automated containment & enrichment via Cortex XSOAR playbooks',
  },
  {
    value: '35%',
    label: 'Alert Accuracy Gain',
    detail: 'Tuned Splunk ES & Microsoft Sentinel SIEM detection pipelines',
  },
  {
    value: 'Tier 3',
    label: 'DoD Clearance',
    detail: 'Active U.S. Government Security Clearance · Army Reserve 36B',
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'army-reserve',
    index: '01',
    organization: 'U.S. Army Reserve',
    role: 'Financial Management Technician (MOS: 36B)',
    period: 'Sep 2025 – Present',
    location: 'Fort Jackson, South Carolina, USA',
    badge: 'Active Tier 3 DoD Clearance',
    accent: 'brass',
    summary:
      'Active Duty for Training (BCT & AIT) combining military operational discipline, DoD enterprise financial systems, and strict accountability compliance.',
    impactMetrics: ['Tier 3 DoD Favorable', 'BCT & AIT Completed', 'GFEBS · MILPAY · DDS'],
    highlights: [
      'Completed Basic Combat Training (BCT) with focus on military discipline, physical readiness, and foundational combat skills.',
      'Completed Advanced Individual Training (AIT) in Financial Management (MOS 36B).',
      'Gained hands-on training in U.S. Army finance systems including GFEBS (General Fund Enterprise Business System), DDS, and MILPAY.',
      'Supported financial operations covering payroll processing, budgeting, and audited military financial documentation.',
      'Trained in Basic Combatives and Advanced Individual Combatives techniques for self-defense and operational readiness.',
      'Developed rigorous command of military financial compliance, accountability, and reporting procedures.',
    ],
    stack: ['GFEBS', 'MILPAY', 'DDS', 'DoD Compliance', 'Tier 3 Clearance'],
  },
  {
    id: 'meta',
    index: '02',
    organization: 'Meta',
    role: 'Cyber Security Engineer',
    period: 'Jun 2024 – Aug 2025',
    location: 'United States',
    badge: 'Enterprise SOC & Cloud Security',
    accent: 'emerald',
    summary:
      'Architected high-signal SIEM/SOAR detection pipelines, led 200K+ endpoint threat hunting, and integrated LLM-assisted security triage across multi-cloud production environments.',
    impactMetrics: ['+35% Alert Accuracy', '-40% MTTR', '200K+ Endpoints'],
    highlights: [
      'Designed and optimized enterprise-scale SIEM detection pipelines in Splunk Enterprise Security and Microsoft Sentinel, improving alert accuracy by 35% and significantly reducing false positives.',
      'Led real-time threat hunting operations across 200K+ endpoint environments using CrowdStrike Falcon and Microsoft Defender for Endpoint.',
      'Built automated SOAR playbooks in Palo Alto Cortex XSOAR, cutting incident response time (MTTR) by 40%.',
      'Implemented cloud security monitoring across AWS and Azure environments using AWS Security Hub, GuardDuty, and Azure Defender.',
      'Developed custom detection rules mapped to MITRE ATT&CK techniques, strengthening early-stage ransomware detection capability.',
      'Integrated AI-assisted security triage workflows using LLM-based alert summarization and anomaly prioritization tools, increasing SOC analyst efficiency.',
      'Led production incident response for phishing, privilege escalation, and lateral movement attacks.',
      'Collaborated with DevSecOps teams to embed automated security controls into CI/CD pipelines using Terraform and GitHub Actions.',
    ],
    stack: [
      'Splunk ES',
      'Microsoft Sentinel',
      'Cortex XSOAR',
      'CrowdStrike Falcon',
      'Defender for Endpoint',
      'AWS GuardDuty',
      'Security Hub',
      'Azure Defender',
      'MITRE ATT&CK',
      'Terraform',
      'GitHub Actions',
      'LLM Triage',
    ],
  },
  {
    id: 'infosys',
    index: '03',
    organization: 'Infosys',
    role: 'Cyber Security Engineer (SOC Analyst – L2/L3)',
    period: 'Jun 2021 – May 2023',
    location: 'India',
    badge: 'Global SOC Operations',
    accent: 'emerald',
    summary:
      'Operated global L2/L3 SOC monitoring and incident response for enterprise clients, triaging 500+ daily alerts while engineering SIEM correlation content and compliance readiness.',
    impactMetrics: ['500+ Daily Alerts', '+30% Detection Efficiency', 'ISO 27001 · NIST · SOC 2'],
    highlights: [
      'Monitored enterprise SOC environments using Splunk, IBM QRadar, and ELK Stack, handling 500+ security alerts daily across global clients.',
      'Performed Tier-2 incident response for malware, phishing, brute force, and insider threat scenarios.',
      'Leveraged CrowdStrike EDR and Microsoft Defender ATP for endpoint investigation, containment, and remediation actions.',
      'Developed and tuned SIEM correlation rules and operational dashboards, improving detection efficiency by 30%.',
      'Conducted cross-platform log analysis across Windows, Linux, network, and cloud telemetry using KQL and SPL queries.',
      'Executed vulnerability assessments with Tenable Nessus and Qualys, driving remediation across enterprise systems.',
      'Mapped threat telemetry and attack simulation findings against the MITRE ATT&CK framework.',
      'Built SOAR automation workflows for repetitive SOC operations including ticket enrichment and alert classification.',
      'Supported compliance audits aligned with ISO 27001, NIST, and SOC 2 frameworks.',
    ],
    stack: [
      'Splunk',
      'IBM QRadar',
      'Elastic SIEM',
      'CrowdStrike EDR',
      'Defender ATP',
      'KQL',
      'SPL',
      'Nessus',
      'Qualys',
      'ISO 27001 / NIST / SOC 2',
    ],
  },
];

export const TRIAGE_SCENARIOS: TriageScenario[] = [
  {
    id: 'encoded-ps',
    title: 'Obfuscated PowerShell Execution',
    source: 'Splunk · Windows Event 4688 / Sysmon',
    rawLog:
      'host=FIN-WKSTN-042 proc=powershell.exe args="-nop -w hidden -enc JABjAD0ATgBlAHcALQBPAGIAagBlAGMAdAA..." parent=winword.exe',
    severity: 'Critical',
    confidence: '96.4% Malicious',
    mitreTactic: 'Execution · Defense Evasion',
    mitreTechnique: 'T1059.001 — PowerShell',
    summary:
      'Office process spawned a hidden Base64-encoded PowerShell cradle indicative of initial payload staging. Correlated with outbound connection to uncategorized IP.',
    recommendedAction:
      'Isolate host via CrowdStrike Falcon API, revoke active session tokens in Okta, and escalate to Tier-2 IR with decoded script artifact.',
  },
  {
    id: 'token-replay',
    title: 'Anomalous Session & Impossible Travel',
    source: 'Microsoft Sentinel · Entra ID Sign-In Logs',
    rawLog:
      'user=svc.admin src_ip=185.220.101.14 geo=DE prev_geo=US_AZ delta_min=11 auth=MFA_Token_Replay app=AzurePortal',
    severity: 'High',
    confidence: '91.8% Suspicious',
    mitreTactic: 'Defense Evasion · Lateral Movement',
    mitreTechnique: 'T1550.001 — Application Access Token',
    summary:
      'Privileged account authenticated from two geographically impossible endpoints within 11 minutes using a replayed session artifact without fresh MFA challenge.',
    recommendedAction:
      'Trigger Cortex XSOAR playbook to invalidate refresh tokens, enforce conditional access block, and inspect Azure AD audit logs for role assignments.',
  },
  {
    id: 'benign-scan',
    title: 'Scheduled Internal Vulnerability Sweep',
    source: 'Splunk · Palo Alto NGFW Traffic',
    rawLog:
      'src_ip=10.24.8.15 host=nessus-prod-01 dst_ports=22,80,443,3389 count=412 window=60s policy=authorized_scan',
    severity: 'Suppressed',
    confidence: '98.9% Benign',
    mitreTactic: 'Baseline Activity',
    mitreTechnique: 'Authorized Tenable Nessus Window',
    summary:
      'Port-sweep signature originated from verified internal Nessus scanner during approved maintenance window. Automatically de-prioritized to prevent analyst fatigue.',
    recommendedAction:
      'Auto-close alert with enriched asset metadata and append audit reference to weekly SOC suppression review.',
  },
];

export const CLOUD_SCENARIOS: CloudScenario[] = [
  {
    id: 'iam-privesc',
    title: 'IAM Policy Attachment Privilege Escalation',
    cloud: 'AWS',
    telemetrySource: 'AWS CloudTrail → GuardDuty → Security Hub',
    detectionQuery: `AWSCloudTrail
| where EventName in ("AttachUserPolicy", "PutRolePolicy")
| where RequestParameters has "AdministratorAccess"
| where UserIdentityArn !in (AuthorizedDeployers)
| summarize Events=count() by UserIdentityArn, SourceIpAddress`,
    mitreId: 'T1098 — Account Manipulation',
    automatedResponse:
      'Detaches unauthorized policy via Lambda/SOAR hook, snapshots IAM state, and opens high-severity Sentinel incident.',
    outcome: 'Blocked lateral cloud escalation in < 45 seconds during simulated red-team exercise.',
  },
  {
    id: 'azure-storage',
    title: 'Public Storage Exposure & Suspicious Access',
    cloud: 'Azure',
    telemetrySource: 'Microsoft Defender for Cloud → Microsoft Sentinel',
    detectionQuery: `SecurityAlert
| where ProviderName == "Azure Security Center"
| where AlertName has_any ("Unusual access to storage", "Anonymous access enabled")
| extend Account = tostring(parse_json(Entities)[0].Name)
| project TimeGenerated, AlertSeverity, Account, Description`,
    mitreId: 'T1530 — Data from Cloud Storage',
    automatedResponse:
      'Reverts public blob access flag via Terraform drift policy, rotates SAS keys, and alerts cloud security on-call.',
    outcome: 'Eliminated unauthenticated data exposure path across simulated multi-tenant buckets.',
  },
  {
    id: 'cross-cloud-drift',
    title: 'Cross-Cloud Security Group & Firewall Drift',
    cloud: 'Multi-Cloud',
    telemetrySource: 'AWS Security Hub + Azure Defender → Sentinel',
    detectionQuery: `union AWSVPCFlow, AzureNetworkAnalytics
| where Action == "ALLOW" and DestPort in (22, 3389)
| where SourceCidr == "0.0.0.0/0"
| summarize ExposedAssets=dcount(ResourceId) by CloudProvider, DestPort`,
    mitreId: 'T1190 — Exploit Public-Facing Application',
    automatedResponse:
      'Flags non-compliant Terraform PR in GitHub Actions and notifies DevSecOps channel with exact rule remediation.',
    outcome: 'Enforced zero-open-ingress guardrails across AWS & Azure lab VPCs prior to deployment.',
  },
];

export const SKILL_DOMAINS = [
  { id: 'all', label: 'All Capabilities' },
  { id: 'soc', label: 'SOC & Detection' },
  { id: 'cloud-net', label: 'Cloud, Endpoint & Network' },
  { id: 'devsecops', label: 'DevSecOps & Automation' },
  { id: 'ai-dod', label: 'AI Security & DoD' },
] as const;

export type SkillDomainId = (typeof SKILL_DOMAINS)[number]['id'];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'siem',
    domain: 'soc',
    category: 'SIEM Engineering',
    items: ['Splunk Enterprise Security', 'Microsoft Sentinel', 'IBM QRadar', 'Elastic SIEM'],
  },
  {
    id: 'soar',
    domain: 'soc',
    category: 'SOAR & Orchestration',
    items: ['Palo Alto Cortex XSOAR', 'Splunk SOAR', 'Tines', 'Shuffle'],
  },
  {
    id: 'detection',
    domain: 'soc',
    category: 'Detection Engineering',
    items: ['MITRE ATT&CK', 'Sigma Rules', 'KQL', 'SPL'],
  },
  {
    id: 'threat-intel',
    domain: 'soc',
    category: 'Threat Intelligence',
    items: ['MISP', 'ThreatConnect', 'Anomali', 'Recorded Future'],
  },
  {
    id: 'edr',
    domain: 'cloud-net',
    category: 'EDR / XDR',
    items: ['CrowdStrike Falcon', 'Microsoft Defender for Endpoint', 'SentinelOne'],
  },
  {
    id: 'cloud',
    domain: 'cloud-net',
    category: 'Cloud Security',
    items: [
      'AWS Security Hub',
      'AWS GuardDuty',
      'Azure Defender',
      'GCP Security Command Center',
    ],
  },
  {
    id: 'iam',
    domain: 'cloud-net',
    category: 'IAM & Zero Trust',
    items: ['Okta', 'Azure AD / Entra ID', 'CyberArk', 'Zscaler'],
  },
  {
    id: 'network',
    domain: 'cloud-net',
    category: 'Network Security',
    items: ['Palo Alto NGFW', 'Cisco ASA / Firepower', 'Snort IDS/IPS', 'Suricata'],
  },
  {
    id: 'devsecops-tools',
    domain: 'devsecops',
    category: 'DevSecOps & IaC',
    items: ['Terraform', 'GitHub Actions', 'Docker', 'Kubernetes', 'Jenkins'],
  },
  {
    id: 'vuln',
    domain: 'devsecops',
    category: 'Vulnerability Management',
    items: ['Tenable Nessus', 'Qualys', 'Rapid7 InsightVM'],
  },
  {
    id: 'scripting',
    domain: 'devsecops',
    category: 'Scripting & Automation',
    items: ['Python', 'PowerShell', 'Bash'],
  },
  {
    id: 'ai-security',
    domain: 'ai-dod',
    category: 'AI Security & SOC Automation',
    items: [
      'Microsoft Security Copilot',
      'Splunk AI Assistant',
      'GPT-Based SOC Automation',
      'Anomaly Detection Models',
    ],
  },
  {
    id: 'dod',
    domain: 'ai-dod',
    category: 'DoD Systems & Governance',
    items: ['GFEBS', 'MILPAY', 'DDS', 'ISO 27001', 'NIST', 'SOC 2'],
  },
];

export const EDUCATION = {
  institution: 'New Jersey Institute of Technology (NJIT)',
  degree: 'Master of Science (MS), Computer Science',
  period: 'September 2023 – December 2024',
  location: 'Newark, New Jersey',
};

export const CERTIFICATIONS: CertificationItem[] = [
  {
    title: 'Foundations of Cybersecurity',
    issuer: 'Cybersecurity Specialization',
    area: 'Security Operations & Risk',
  },
  {
    title: 'AWS Academy Graduate — AWS Academy Cloud Foundations',
    issuer: 'Amazon Web Services (AWS Academy)',
    area: 'Cloud Architecture & Security',
  },
  {
    title: 'AWS Academy Graduate — AWS Academy Cloud Developing',
    issuer: 'Amazon Web Services (AWS Academy)',
    area: 'Cloud Engineering & IAM',
  },
  {
    title: 'Certificate of Completion — Introduction to Jupyter',
    issuer: 'Data & Analytics',
    area: 'Security Analytics & Python',
  },
];

export const SERVICE_CATEGORIES: { id: ServiceCategoryId; label: string }[] = [
  { id: 'all', label: 'All Services (06)' },
  { id: 'advisory', label: 'Compliance, Auditing & Consulting' },
  { id: 'testing', label: 'Software, UAT & Scenario Testing' },
];

export const FREELANCE_SERVICES: FreelanceService[] = [
  {
    id: 'compliance',
    index: '01',
    category: 'advisory',
    categoryLabel: 'Compliance & Governance',
    title: 'Security Compliance Readiness',
    summary:
      'End-to-end compliance gap assessments and control implementation aligned with ISO 27001, NIST, and SOC 2 frameworks to prepare teams for smooth certification.',
    deliverables: [
      'ISO 27001, NIST & SOC 2 control mapping and gap remediation plans',
      'Policy documentation, evidence collection & audit-readiness binders',
      'Continuous compliance monitoring across AWS, Azure & IAM',
    ],
    accent: 'brass',
  },
  {
    id: 'auditing',
    index: '02',
    category: 'advisory',
    categoryLabel: 'Security Auditing',
    title: 'Independent Security Auditing',
    summary:
      'Thorough technical and procedural audits across cloud infrastructure, identity permissions, logging pipelines, and endpoint controls to surface risk before external auditors do.',
    deliverables: [
      'Cloud posture, IAM least-privilege & network firewall rule reviews',
      'SIEM telemetry coverage, alert fidelity & incident response audit trails',
      'Executive risk findings report with prioritized remediation steps',
    ],
    accent: 'brass',
  },
  {
    id: 'consulting',
    index: '03',
    category: 'advisory',
    categoryLabel: 'Advisory & Consulting',
    title: 'Cybersecurity & SOC Consulting',
    summary:
      'Hands-on advisory for organizations modernizing security operations — from Splunk & Microsoft Sentinel tuning to SOAR automation, cloud security architecture, and AI-assisted triage.',
    deliverables: [
      'SIEM/SOAR architecture optimization & false-positive reduction',
      'MITRE ATT&CK detection engineering & ransomware readiness',
      'DevSecOps CI/CD security guardrails using Terraform & GitHub Actions',
    ],
    accent: 'brass',
  },
  {
    id: 'software-testing',
    index: '04',
    category: 'testing',
    categoryLabel: 'Quality Engineering',
    title: 'Software Testing & QA',
    summary:
      'Structured functional, regression, API, and security-conscious software testing to catch defects early and protect release quality across web and enterprise applications.',
    deliverables: [
      'Comprehensive test plans, structured test cases & defect tracking',
      'Functional, regression, cross-browser & WCAG accessibility verification',
      'Clear reproduction steps and sign-off quality reports',
    ],
    accent: 'emerald',
  },
  {
    id: 'uat',
    index: '05',
    category: 'testing',
    categoryLabel: 'Release Validation',
    title: 'User Acceptance Testing (UAT)',
    summary:
      'Business-focused validation confirming that new releases and enterprise workflows satisfy stakeholder requirements, compliance rules, and real user expectations prior to go-live.',
    deliverables: [
      'UAT test script design aligned with business & compliance requirements',
      'End-to-end stakeholder workflow validation & defect triage coordination',
      'Formal UAT execution evidence & production go-live sign-off summaries',
    ],
    accent: 'emerald',
  },
  {
    id: 'scenario-testing',
    index: '06',
    category: 'testing',
    categoryLabel: 'Resilience Testing',
    title: 'Scenario-Based Testing',
    summary:
      'Realistic multi-step operational, edge-case, and adversarial scenario testing — validating how applications, permissions, and security controls behave under real-world pressure.',
    deliverables: [
      'Complex end-to-end user journey & role-based access scenario validation',
      'Edge-case failure modes, negative testing & abuse-case simulations',
      'Actionable hardening and UX reliability recommendations',
    ],
    accent: 'emerald',
  },
];
