import fs from "fs";
import path from "path";
import { safetyModuleContent } from "./module-content-safety";
import { mktSalesModuleContent } from "./module-content-mkt-sales";
import { finOpsEngModuleContent } from "./module-content-fin-ops-eng";

const ALL_CONTENT: Record<string, string> = {
  ...safetyModuleContent,
  ...mktSalesModuleContent,
  ...finOpsEngModuleContent,
};

type ModuleMeta = {
  id: string;
  title: string;
  description: string;
  category: "safety" | "role_specific";
  duration_minutes: number;
  order: number;
};

const ENHANCED_DESCRIPTIONS: Record<string, string> = {
  "safety-hallucinations":
    "Master enterprise-grade hallucination detection before AI outputs reach customers, regulators, or the board. Apply the two-source verification rule, RAG grounding discipline, and tiered human-in-the-loop review protocols used by Fortune 500 AI governance teams across India BFSI and global healthtech operations.",
  "safety-dpdp":
    "Operationalise India's Digital Personal Data Protection Act (2023) in every AI workflow—consent, purpose limitation, data minimisation, and cross-border transfer controls—before any prompt contains employee, customer, or vendor PII in regulated enterprise environments.",
  "safety-bias":
    "Identify demographic, regional, and linguistic bias in AI outputs affecting hiring, lending-like decisions, marketing, and customer service across India's diverse markets. Deploy fairness testing, inclusive prompting, and DEI-aligned review gates before AI influences people at scale.",
  "safety-prompt-injection":
    "Defend chatbots, copilots, and agentic workflows against prompt injection, jailbreaks, and indirect attacks via RAG documents and user uploads. Implement OWASP-aligned input sanitisation, output filtering, and SOC-ready incident response for production LLM interfaces.",
  "safety-ip":
    "Navigate copyright, trademark, trade secret, and open-source licensing risks when AI generates code, campaigns, financial models, and customer deliverables. Protect proprietary strategy from exposure through public AI tools and opaque vendor retention policies.",
  "safety-gdpr-eu-ai-act":
    "Apply GDPR lawful basis, data subject rights, DPIAs, and EU AI Act high-risk obligations for deployments serving European customers and employees from India-based delivery centres. Build transparency, human oversight, and conformity documentation before production release.",
  "safety-uk-gdpr":
    "Implement UK GDPR, ICO guidance, and post-Brexit transfer mechanisms when AI processes UK resident data from India-based teams. Deploy UK-specific privacy notices, breach timelines, and controller-processor accountability distinct from EU baselines.",
  "safety-hipaa-phi":
    "Protect PHI in AI workflows for healthcare BPO, insurance, and employee wellness programmes under HIPAA and equivalent regimes. Enforce minimum necessary access, BAA constraints, de-identification, and audit logging before health data enters any prompt.",
  "safety-nist-ai-rmf":
    "Operationalise NIST AI RMF Govern, Map, Measure, and Manage functions for enterprise AI adoption aligned with US federal guidance and global procurement requirements. Build risk registers and continuous monitoring that satisfy board, CISO, and regulator expectations.",
  "safety-owasp-llm":
    "Mitigate OWASP LLM Top 10 risks—prompt injection, insecure output handling, training data poisoning, and excessive agency—in enterprise copilots and agentic workflows. Implement secure-by-design patterns before production release.",
  "safety-rbi-bfsi":
    "Apply RBI expectations and BFSI sector guidance for responsible AI in lending, fraud detection, KYC, and customer service. Enforce explainability, fair treatment, model validation, and board oversight before AI influences regulated financial decisions in India.",
  "safety-pdpa-apac":
    "Comply with Singapore PDPA, APAC privacy laws, and cross-border transfer rules when AI processes personal data across India, ASEAN, and Asia-Pacific operations. Align consent management and purpose specification for AI-driven programmes.",
  "safety-iso-42001":
    "Align enterprise AI programmes with ISO/IEC 42001 and ISO/IEC 23894 for auditable, certifiable AI governance. Establish policy lifecycle, role accountability, and continual improvement cycles suitable for sovereign-AI strategies.",
  "mkt-icp-research":
    "Transform fragmented market signals into DPDP-compliant ICP definitions using AI synthesis—without inferring sensitive attributes or pasting raw CRM exports into unapproved tools.",
  "mkt-positioning-messaging":
    "Architect enterprise messaging systems that preserve brand integrity, regional nuance, and EU AI Act transparency across India, APAC, and global regulated buyer journeys.",
  "mkt-content-ops":
    "Scale campaign production with AI-first drafts, editorial control towers, and legal checkpoints that prevent hallucinated claims from reaching BFSI and healthtech audiences.",
  "mkt-performance-analytics":
    "Build attribution narratives executives trust—AI-assisted analysis with explicit assumptions, channel overlap handling, and audit-friendly methodology documentation.",
  "mkt-abm-orchestration":
    "Orchestrate account-based programmes that personalise at scale while protecting confidential intelligence and meeting data minimisation obligations for named accounts.",
  "mkt-partner-comms":
    "Enable partner ecosystems with co-branded AI-assisted kits governed by contractual claims control, trademark compliance, and regional regulatory nuance.",
  "mkt-exec-storytelling":
    "Craft board-ready brand and growth narratives with AI scaffolding—every metric verified, every forward-looking statement legally cleared before leadership review.",
  "mkt-eu-ai-act-transparency":
    "Deploy AI-driven marketing experiences in the EU with mandatory transparency disclosures, human oversight paths, and prohibited-practice screening before launch.",
  "sales-account-research":
    "Accelerate enterprise deal preparation with AI-synthesised account intelligence from approved sources—separating verified facts from inference to protect credibility in regulated accounts.",
  "sales-discovery-design":
    "Design discovery conversations that surface business value and compliance requirements across CFO, CISO, and operations stakeholders in complex BFSI and healthtech deals.",
  "sales-proposal-crafting":
    "Draft winning proposals with AI efficiency while keeping pricing, legal terms, and AI capability claims strictly human-approved for audit-ready customer commitments.",
  "sales-objection-handling":
    "Prepare negotiation playbooks with AI scenario drills grounded in approved commitments—preventing overpromise that triggers RBI scrutiny or delivery failure.",
  "sales-multi-threading":
    "Map influence networks and sequence stakeholder engagement with AI assistance while protecting deal intelligence and personal data under DPDP and GDPR constraints.",
  "sales-forecast-discipline":
    "Strengthen forecast accuracy with AI-assisted risk signals and evidence-based stage exits—replacing optimism bias with confidence-calibrated pipeline narratives.",
  "sales-renewal-expansion":
    "Drive expansion and renewal with AI-identified adoption gaps and value moments, aligned to customer success metrics and procurement governance in regulated industries.",
  "sales-rbi-proposal-governance":
    "Structure AI-assisted proposals for Indian banks and NBFCs with RBI-aligned risk language, data residency commitments, and defensible model governance representations.",
  "fin-close-quality":
    "Accelerate close cycles with AI anomaly detection while preserving SOX-grade controls, reconciliation evidence, and auditor-ready exception documentation.",
  "fin-fpna-scenarios":
    "Generate decision-ready FP&A scenarios with explicit assumptions and sensitivity bounds—never letting AI speculative variables contaminate board-facing forecasts.",
  "fin-management-reporting":
    "Produce executive commentary with AI drafts anchored to verified GL linkages, Ind AS definitions, and human sign-off on every material variance explanation.",
  "fin-compliance-controls":
    "Translate regulatory policy into prompt-safe guardrails for SOX-like controls, RBI reporting, and board governance—with immutable evidence of human reviewer approval.",
  "fin-procure-pay-analytics":
    "Detect spend leakage and vendor non-compliance with AI pattern analysis on pseudonymised transaction data—escalating fraud signals through established control workflows.",
  "fin-investor-readiness":
    "Prepare investor and board materials with AI first drafts stress-tested for narrative consistency, forward-looking statement controls, and SEBI-aligned disclosure discipline.",
  "fin-fraud-risk-signals":
    "Surface journal, vendor, and timing anomalies with AI-assisted detection—distinguishing legitimate business exceptions from escalation-worthy fraud indicators.",
  "fin-rbi-model-validation":
    "Apply RBI-aligned model risk management when AI assists credit, fraud, or KYC decisions—documenting validation, challenger models, and board oversight before production use.",
  "fin-sox-ai-audit-trail":
    "Build immutable audit trails linking every AI-assisted financial artifact to source data, prompt metadata, and reviewer sign-off for external audit and RBI examination.",
  "fin-eu-ai-act-reporting":
    "Govern AI in investor reporting and EU-facing financial narratives under EU AI Act transparency and GDPR cross-border rules—with human accountability for material statements.",
  "ops-process-mapping":
    "Diagnose operational bottlenecks with AI-assisted process maps validated by frontline teams—embedding compliance checkpoints before redesign in regulated service delivery.",
  "ops-sop-modernisation":
    "Modernise SOPs with AI drafting under mandatory SME validation—preventing AI-invented control steps from reaching shop floors or healthcare BPO workflows.",
  "ops-vendor-governance":
    "Monitor vendor SLA performance with AI summaries while protecting commercial confidentiality and meeting RBI third-party risk documentation requirements.",
  "ops-demand-capacity":
    "Forecast demand and model staffing trade-offs with AI—presenting confidence intervals and contingency triggers instead of false precision in capacity plans.",
  "ops-incident-response":
    "Generate incident briefs with AI speed while preserving human command authority, HIPAA minimum necessary rules, and regulator-ready communication timelines.",
  "ops-cost-to-serve":
    "Prioritise efficiency initiatives with AI-supported cost-to-serve analysis weighted by compliance risk, service quality, and segment profitability—not intuition alone.",
  "ops-change-adoption":
    "Design change rollouts with AI-drafted communications and adoption checkpoints that anticipate resistance and measure behaviour change, not just launch completion.",
  "ops-iso42001-operational-controls":
    "Embed ISO/IEC 42001 control objectives into daily operations—maintaining auditable AI tool usage records, approvals, and corrective actions across sites.",
  "ops-ai-incident-runbook":
    "Execute NIST AI RMF-aligned incident runbooks when copilots leak data or bypass controls—coordinating legal, security, and business continuity with documented evidence.",
  "ops-bfsi-vendor-ai-assurance":
    "Assess third-party AI vendors against RBI governance, data residency, and OWASP LLM requirements—structuring SLA scorecards and exit clauses for model change risk.",
  "eng-requirements-clarity":
    "Convert ambiguous tickets into testable requirements with AI pairing—capturing assumptions explicitly to prevent rework in regulated product delivery.",
  "eng-code-generation-review":
    "Accelerate development with AI scaffolding under mandatory secure review, threat modelling, and architecture consistency checks before merge.",
  "eng-testing-automation":
    "Design high-value automated tests with AI suggestions filtered by business risk—strengthening release confidence for BFSI and healthtech production systems.",
  "eng-security-by-design":
    "Embed authentication, authorisation, and data-exposure checks into AI-assisted development workflows—making secure defaults the fastest engineering path.",
  "eng-incident-debugging":
    "Accelerate root-cause analysis with AI log summarisation under production privacy controls—reducing MTTR without exposing PHI or customer financial data.",
  "eng-architecture-communication":
    "Draft architecture decision records with AI that make scalability, reliability, and compliance trade-offs explicit for cross-functional alignment.",
  "eng-devex-productivity":
    "Improve team throughput with AI-enhanced internal docs and tooling workflows—identifying high-leverage automation without compromising security guardrails.",
  "eng-owasp-production-llm":
    "Harden production LLM integrations against OWASP LLM Top 10 risks with secure SDLC gates, red-team test cases, and NIST-aligned production monitoring.",
};

function escapeTemplateLiteral(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");
}

function escapeString(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function formatModule(mod: ModuleMeta): string {
  const content = ALL_CONTENT[mod.id];
  if (!content) throw new Error(`Missing content for ${mod.id}`);
  const description = ENHANCED_DESCRIPTIONS[mod.id] ?? mod.description;
  const duration = DURATION_OVERRIDES[mod.id] ?? mod.duration_minutes;

  return `    {
      id: "${mod.id}",
      title: "${escapeString(mod.title)}",
      description:
        "${escapeString(description)}",
      category: "${mod.category}",
      duration_minutes: ${duration},
      order: ${mod.order},
      content: \`${escapeTemplateLiteral(content)}\`,
    }`;
}

function parseModulesFromSection(section: string): ModuleMeta[] {
  const modules: ModuleMeta[] = [];
  const blockRegex =
    /\{\s*\n\s*id: "([^"]+)",\s*\n\s*title: "((?:\\.|[^"\\])*)",\s*\n\s*description:\s*\n\s*"((?:\\.|[^"\\])*)",\s*\n\s*category: "([^"]+)",\s*\n\s*duration_minutes: (\d+),\s*\n\s*order: (\d+),/g;

  let match: RegExpExecArray | null;
  while ((match = blockRegex.exec(section)) !== null) {
    modules.push({
      id: match[1],
      title: match[2].replace(/\\"/g, '"'),
      description: match[3].replace(/\\"/g, '"'),
      category: match[4] as ModuleMeta["category"],
      duration_minutes: Number(match[5]),
      order: Number(match[6]),
    });
  }
  return modules;
}

const DURATION_OVERRIDES: Record<string, number> = {
  "safety-bias": 28,
  "safety-ip": 30,
  "mkt-partner-comms": 32,
  "sales-forecast-discipline": 32,
  "ops-change-adoption": 32,
  "eng-devex-productivity": 32,
};

const demoPath = path.join(process.cwd(), "src/lib/demo-data.ts");
const src = fs.readFileSync(demoPath, "utf8");

const safetyStart = src.indexOf("export const safetyModules:");
const safetyEnd = src.indexOf("export const SAFETY_MODULES");
const roleStart = src.indexOf("const roleSpecificModules:");
const roleEnd = src.indexOf("export const learningPaths:");

const safetyModules = parseModulesFromSection(src.slice(safetyStart, safetyEnd));
const roleSection = src.slice(roleStart, roleEnd);

const roles = [
  "marketing_manager",
  "sales_executive",
  "finance_analyst",
  "operations_lead",
  "software_engineer",
] as const;

const roleModules: Record<(typeof roles)[number], ModuleMeta[]> = {
  marketing_manager: [],
  sales_executive: [],
  finance_analyst: [],
  operations_lead: [],
  software_engineer: [],
};

for (const role of roles) {
  const roleBlockStart = roleSection.indexOf(`${role}: [`);
  const nextRoleIdx = roles
    .map((r) => roleSection.indexOf(`${r}: [`, roleBlockStart + 1))
    .filter((i) => i > roleBlockStart);
  const roleBlockEnd =
    nextRoleIdx.length > 0 ? Math.min(...nextRoleIdx) : roleSection.indexOf("};");
  roleModules[role] = parseModulesFromSection(
    roleSection.slice(roleBlockStart, roleBlockEnd)
  );
}

const safetyOut =
  "export const safetyModules: LearningModule[] = [\n" +
  safetyModules.map(formatModule).join(",\n") +
  "\n];\n\n";

let roleOut = "const roleSpecificModules: Record<UserRole, LearningModule[]> = {\n";
for (const role of roles) {
  roleOut += `  ${role}: [\n`;
  roleOut += roleModules[role].map(formatModule).join(",\n");
  roleOut += ",\n  ],\n";
}
roleOut += "};\n\n";

const newSrc = src.slice(0, safetyStart) + safetyOut + src.slice(safetyEnd, roleStart) + roleOut + src.slice(roleEnd);
fs.writeFileSync(demoPath, newSrc);

const total = safetyModules.length + Object.values(roleModules).flat().length;
console.log(`✅ Rebuilt ${total} modules with content`);
console.log(`   Safety: ${safetyModules.length}, Role: ${Object.values(roleModules).flat().length}`);
