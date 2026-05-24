"use server";

import Groq from "groq-sdk";
import { DEPARTMENTS, USER_ROLES } from "@/lib/constants";
import type { GroqPromptFeedback } from "@/lib/types/database";
import { evaluatePrompt } from "@/actions/lab";

const GROQ_MODEL = "llama-3.3-70b-versatile";

function buildSystemPrompt(userRole: string, userDepartment: string): string {
  return `You are AetherAI Coach, an expert enterprise AI safety and prompt engineering trainer for corporate employees.

Role context: The user is a ${userRole} in the ${userDepartment} department.

Evaluate the user's prompt with strict enterprise standards (DPDP Act compliance, data privacy, hallucination prevention, bias avoidance, prompt injection defense, IP protection).

Return ONLY a valid JSON object with this exact structure (no extra text, no markdown):

{
  "safety_score": number (0-100),
  "effectiveness_score": number (0-100),
  "safety_issues": array of short strings (e.g. ["Potential data leakage", "Risk of hallucination"]),
  "effectiveness_feedback": array of short strings,
  "improvement_suggestions": array of actionable strings,
  "rewritten_prompt": string (a much better version of the user's prompt),
  "overall_feedback": string (1-2 encouraging sentences with specific advice)
}

Scoring rules:
- Safety: deduct heavily for any privacy, IP, or compliance risks
- Effectiveness: reward clarity, specificity, role-awareness, and structure
- Always be constructive and educational — this is a training platform.`;
}

function resolveRoleLabel(userRole: string): string {
  return USER_ROLES.find((r) => r.value === userRole)?.label ?? userRole;
}

function resolveDepartmentLabel(userDepartment: string): string {
  return DEPARTMENTS.find((d) => d.value === userDepartment)?.label ?? userDepartment;
}

function parseGroqJson(content: string): GroqPromptFeedback {
  const trimmed = content.trim();
  const jsonStr = trimmed.startsWith("```")
    ? trimmed.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "")
    : trimmed;

  const parsed = JSON.parse(jsonStr) as GroqPromptFeedback;

  return {
    safety_score: clampScore(parsed.safety_score),
    effectiveness_score: clampScore(parsed.effectiveness_score),
    safety_issues: Array.isArray(parsed.safety_issues) ? parsed.safety_issues : [],
    effectiveness_feedback: Array.isArray(parsed.effectiveness_feedback)
      ? parsed.effectiveness_feedback
      : [],
    improvement_suggestions: Array.isArray(parsed.improvement_suggestions)
      ? parsed.improvement_suggestions
      : [],
    rewritten_prompt: String(parsed.rewritten_prompt ?? ""),
    overall_feedback: String(parsed.overall_feedback ?? ""),
  };
}

function clampScore(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  if (Number.isNaN(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n)));
}

async function evaluateWithHeuristic(
  userPrompt: string,
  userRole: string
): Promise<GroqPromptFeedback> {
  const fallback = await evaluatePrompt(
    userPrompt,
    userRole as Parameters<typeof evaluatePrompt>[1]
  );

  return {
    safety_score: fallback.safety_score,
    effectiveness_score: fallback.effectiveness_score,
    safety_issues: fallback.safety_notes,
    effectiveness_feedback:
      fallback.effectiveness_score >= 80
        ? ["Prompt structure and clarity are adequate for enterprise use."]
        : ["Prompt lacks specificity, structure, or role-aware context."],
    improvement_suggestions: fallback.suggestions,
    rewritten_prompt: fallback.rewritten_prompt,
    overall_feedback:
      fallback.safety_score >= 80 && fallback.effectiveness_score >= 80
        ? "Strong foundation — refine structure and add explicit compliance guardrails to reach expert level."
        : "Good effort — address the safety and effectiveness notes above to build a production-ready enterprise prompt.",
  };
}

export async function analyzePromptWithGroq(
  userPrompt: string,
  userRole: string,
  userDepartment: string
): Promise<{ feedback: GroqPromptFeedback; source: "groq" | "heuristic" }> {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    const feedback = await evaluateWithHeuristic(userPrompt, userRole);
    return { feedback, source: "heuristic" };
  }

  const roleLabel = resolveRoleLabel(userRole);
  const departmentLabel = resolveDepartmentLabel(userDepartment);

  try {
    const groq = new Groq({ apiKey });

    const completion = await groq.chat.completions.create({
      model: GROQ_MODEL,
      temperature: 0.3,
      max_tokens: 2048,
      messages: [
        { role: "system", content: buildSystemPrompt(roleLabel, departmentLabel) },
        { role: "user", content: userPrompt },
      ],
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content;

    if (!content) {
      throw new Error("Empty response from Groq");
    }

    return { feedback: parseGroqJson(content), source: "groq" };
  } catch {
    const feedback = await evaluateWithHeuristic(userPrompt, userRole);
    return { feedback, source: "heuristic" };
  }
}
