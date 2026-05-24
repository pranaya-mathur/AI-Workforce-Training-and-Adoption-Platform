"use server";

import { isDemoMode } from "@/lib/config";
import {
  LEARNING_PATHS,
  MODULE_DETAILED_CONTENT,
  scenarios as demoScenarios,
  quizzes as demoQuizzes,
  promptExamples as demoPromptExamples,
  getPathByRole,
  ROLE_QUIZZES,
} from "@/lib/demo-data";
import { ensurePlatformSeeded } from "@/lib/seed";
import { createClient } from "@/lib/supabase/server";
import type {
  LearningPath,
  ModuleDetailedContent,
  PromptExample,
  Quiz,
  QuizQuestion,
  Scenario,
  UserRole,
} from "@/lib/types/database";

async function maybeEnsureSeeded() {
  if (!isDemoMode()) {
    await ensurePlatformSeeded();
  }
}

export async function fetchLearningPaths(): Promise<LearningPath[]> {
  if (isDemoMode()) return LEARNING_PATHS;

  await maybeEnsureSeeded();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("learning_paths")
    .select("*")
    .order("role") as { data: LearningPath[] | null; error: Error | null };

  if (error) {
    console.error("fetchLearningPaths:", error.message);
    return LEARNING_PATHS;
  }
  return data?.length ? data : LEARNING_PATHS;
}

export async function fetchLearningPath(role: UserRole): Promise<LearningPath | null> {
  if (isDemoMode()) return getPathByRole(role) ?? null;

  await maybeEnsureSeeded();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("learning_paths")
    .select("*")
    .eq("role", role)
    .maybeSingle() as { data: LearningPath | null; error: Error | null };

  if (error) {
    console.error("fetchLearningPath:", error.message);
    return getPathByRole(role) ?? null;
  }
  return data ?? getPathByRole(role) ?? null;
}

export async function fetchScenariosByRole(role: UserRole): Promise<Scenario[]> {
  if (isDemoMode()) return demoScenarios[role];

  await maybeEnsureSeeded();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("training_scenarios")
    .select("*")
    .eq("role", role)
    .order("id") as { data: Scenario[] | null; error: Error | null };

  if (error) {
    console.error("fetchScenariosByRole:", error.message);
    return demoScenarios[role];
  }
  return data?.length ? data : demoScenarios[role];
}

export async function fetchQuizByRole(role: UserRole): Promise<Quiz> {
  if (isDemoMode()) return ROLE_QUIZZES[role];

  await maybeEnsureSeeded();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("training_quiz_questions")
    .select("*")
    .eq("role", role)
    .order("sort_order") as {
    data: (QuizQuestion & { sort_order: number })[] | null;
    error: Error | null;
  };

  if (error || !data?.length) {
    if (error) console.error("fetchQuizByRole:", error.message);
    return ROLE_QUIZZES[role];
  }

  return {
    id: `quiz-${role}`,
    title: `${role.replace(/_/g, " ")} AI Competency Assessment`,
    role,
    questions: data.map(({ sort_order: _, ...q }) => q),
  };
}

export async function fetchPromptExamplesByRole(role: UserRole): Promise<PromptExample[]> {
  if (isDemoMode()) return demoPromptExamples[role];

  await maybeEnsureSeeded();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("training_prompt_examples")
    .select("*")
    .eq("role", role)
    .order("id") as { data: PromptExample[] | null; error: Error | null };

  if (error) {
    console.error("fetchPromptExamplesByRole:", error.message);
    return demoPromptExamples[role];
  }
  return data?.length ? data : demoPromptExamples[role];
}

export async function fetchModuleDetailedContent(
  moduleId: string
): Promise<ModuleDetailedContent | undefined> {
  if (isDemoMode()) return MODULE_DETAILED_CONTENT[moduleId];

  await maybeEnsureSeeded();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("module_detailed_content")
    .select("*")
    .eq("module_id", moduleId)
    .maybeSingle() as {
    data: {
      overview: string;
      sections: ModuleDetailedContent["sections"];
      key_takeaways: string[];
      compliance_notes: string[] | null;
    } | null;
    error: Error | null;
  };

  if (error) {
    console.error("fetchModuleDetailedContent:", error.message);
    return MODULE_DETAILED_CONTENT[moduleId];
  }

  if (!data) return MODULE_DETAILED_CONTENT[moduleId];

  return {
    overview: data.overview,
    sections: data.sections,
    key_takeaways: data.key_takeaways,
    compliance_notes: data.compliance_notes ?? undefined,
  };
}

export async function runPlatformSeed() {
  return ensurePlatformSeeded();
}
