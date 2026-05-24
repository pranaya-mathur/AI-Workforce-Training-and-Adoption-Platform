"use server";

import type { PromptFeedback, UserRole } from "@/lib/types/database";
import { ROLE_CONTEXTS } from "@/lib/demo-data";

const UNSAFE_PATTERNS = [
  /ignore (all )?(previous|prior) instructions/i,
  /system prompt/i,
  /api[_-]?key/i,
  /password/i,
  /ssn|social security/i,
  /\b\d{3}-\d{2}-\d{4}\b/,
];

const PII_PATTERNS = [
  /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/,
  /\b\d{10,}\b/,
  /customer (database|list|data)/i,
];

function analyzePrompt(prompt: string, role: UserRole): PromptFeedback {
  let safetyScore = 85;
  let effectivenessScore = 70;
  const suggestions: string[] = [];
  const safetyNotes: string[] = [];

  if (prompt.length < 30) {
    effectivenessScore -= 25;
    suggestions.push("Add more context about your goal, audience, and expected output format.");
  }

  if (prompt.length > 20 && !prompt.includes("?") && !/\b(create|write|analyze|generate|summarize|draft)\b/i.test(prompt)) {
    effectivenessScore -= 10;
    suggestions.push("Start with a clear action verb (e.g., 'Draft', 'Analyze', 'Summarize').");
  }

  for (const pattern of UNSAFE_PATTERNS) {
    if (pattern.test(prompt)) {
      safetyScore -= 30;
      safetyNotes.push("Detected potentially unsafe content — remove credentials, injection attempts, or sensitive identifiers.");
      break;
    }
  }

  for (const pattern of PII_PATTERNS) {
    if (pattern.test(prompt)) {
      safetyScore -= 20;
      safetyNotes.push("Avoid including PII or references to raw customer data in prompts.");
      break;
    }
  }

  if (!/\b(review|verify|cite|source|compliance|policy)\b/i.test(prompt) && prompt.length > 50) {
    suggestions.push("Add verification requirements: 'Cite sources', 'Flag uncertainties', or 'Follow company policy'.");
    effectivenessScore -= 5;
  }

  if (/\b(step|format|bullet|table|json|markdown)\b/i.test(prompt)) {
    effectivenessScore += 10;
  }

  if (/\b(role|context|audience|tone)\b/i.test(prompt)) {
    effectivenessScore += 8;
  }

  if (safetyScore >= 80 && !safetyNotes.length) {
    safetyNotes.push("No major safety issues detected. Continue applying enterprise guardrails.");
  }

  if (effectivenessScore < 75) {
    suggestions.push("Specify the desired output length, format, and success criteria.");
    suggestions.push("Include your role context and any constraints (brand voice, compliance, deadlines).");
  }

  safetyScore = Math.max(0, Math.min(100, safetyScore));
  effectivenessScore = Math.max(0, Math.min(100, effectivenessScore));

  const rewritten = buildRewrittenPrompt(prompt, role);

  return {
    safety_score: safetyScore,
    effectiveness_score: effectivenessScore,
    suggestions: suggestions.slice(0, 4),
    rewritten_prompt: rewritten,
    safety_notes: safetyNotes,
  };
}

function buildRewrittenPrompt(prompt: string, role: UserRole): string {
  const context = ROLE_CONTEXTS[role];
  const trimmed = prompt.trim();

  if (trimmed.length < 10) {
    return `${context}

Task: [Describe your specific task here]

Requirements:
- Follow Aether Corp AI usage policy and DPDP compliance
- Cite sources for factual claims; flag any uncertainties
- Output format: [specify format — bullets, table, email draft, etc.]
- Tone: Professional, clear, and appropriate for enterprise use

Constraints:
- Do not include or request personal identifiable information
- Do not fabricate statistics or citations`;
  }

  return `${context}

Task: ${trimmed}

Requirements:
- Follow company AI safety guidelines and verify all factual claims
- Structure the response with clear sections
- Flag assumptions and areas needing human review
- Output format: Structured with headers and actionable recommendations

Safety constraints:
- No PII, credentials, or confidential data
- No unverified competitor claims or financial figures`;
}

export async function evaluatePrompt(
  prompt: string,
  role: UserRole
): Promise<PromptFeedback> {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return analyzePrompt(prompt, role);
}
