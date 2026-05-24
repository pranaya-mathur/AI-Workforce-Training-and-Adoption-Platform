import {
  LEARNING_PATHS,
  MODULE_DETAILED_CONTENT,
  DEPARTMENT_ADOPTION,
  scenarios,
  quizzes,
  promptExamples,
} from "@/lib/demo-data";
import { createAdminClient, hasAdminClient } from "@/lib/supabase/admin";
import type { UserRole } from "@/lib/types/database";

const SEED_KEY = "platform_seeded_v1";

export async function isPlatformSeeded(): Promise<boolean> {
  if (!hasAdminClient()) return false;

  const admin = createAdminClient();
  const { data } = await admin
    .from("app_metadata")
    .select("value")
    .eq("key", SEED_KEY)
    .maybeSingle();

  return Boolean(data?.value && (data.value as { seeded: boolean }).seeded);
}

export async function seedPlatform(): Promise<{ success: boolean; error?: string }> {
  if (!hasAdminClient()) {
    return {
      success: false,
      error: "SUPABASE_SERVICE_ROLE_KEY is not configured. Run seed manually after setting it.",
    };
  }

  try {
    const admin = createAdminClient();

    const alreadySeeded = await isPlatformSeeded();
    if (alreadySeeded) {
      return { success: true };
    }

    // Learning paths (id is UUID in DB — upsert by role only)
    for (const path of LEARNING_PATHS) {
      const { error } = await admin.from("learning_paths").upsert(
        {
          role: path.role,
          title: path.title,
          description: path.description,
          modules: path.modules,
        },
        { onConflict: "role" }
      );
      if (error) throw new Error(`learning_paths: ${error.message}`);
    }

    // Scenarios
    const scenarioRows = Object.entries(scenarios).flatMap(([, items]) =>
      items.map((s) => ({
        id: s.id,
        role: s.role as UserRole,
        title: s.title,
        difficulty: s.difficulty,
        description: s.description,
        context: s.context,
        challenge: s.challenge,
        ideal_response: s.ideal_response,
      }))
    );
    if (scenarioRows.length) {
      const { error } = await admin.from("training_scenarios").upsert(scenarioRows, {
        onConflict: "id",
      });
      if (error) throw new Error(`training_scenarios: ${error.message}`);
    }

    // Quiz questions
    const quizRows = Object.entries(quizzes).flatMap(([role, questions]) =>
      questions.map((q, index) => ({
        id: q.id,
        role: role as UserRole,
        question: q.question,
        options: q.options,
        correct_index: q.correct_index,
        explanation: q.explanation,
        sort_order: index,
      }))
    );
    if (quizRows.length) {
      const { error } = await admin.from("training_quiz_questions").upsert(quizRows, {
        onConflict: "id",
      });
      if (error) throw new Error(`training_quiz_questions: ${error.message}`);
    }

    // Prompt examples
    const promptRows = Object.entries(promptExamples).flatMap(([, items]) =>
      items.map((p) => ({
        id: p.id,
        role: p.role,
        title: p.title,
        scenario: p.scenario,
        good_prompt: p.good_prompt,
        bad_prompt: p.bad_prompt,
        expected_feedback: p.expected_feedback,
      }))
    );
    if (promptRows.length) {
      const { error } = await admin.from("training_prompt_examples").upsert(promptRows, {
        onConflict: "id",
      });
      if (error) throw new Error(`training_prompt_examples: ${error.message}`);
    }

    // Module detailed content
    const moduleRows = Object.entries(MODULE_DETAILED_CONTENT).map(([moduleId, content]) => ({
      module_id: moduleId,
      overview: content.overview,
      sections: content.sections,
      key_takeaways: content.key_takeaways,
      compliance_notes: content.compliance_notes ?? null,
    }));
    if (moduleRows.length) {
      const { error } = await admin.from("module_detailed_content").upsert(moduleRows, {
        onConflict: "module_id",
      });
      if (error) throw new Error(`module_detailed_content: ${error.message}`);
    }

    // Department adoption baseline (id is UUID in DB — upsert by department only)
    for (const row of DEPARTMENT_ADOPTION) {
      const { error } = await admin.from("department_adoption").upsert(
        {
          department: row.department,
          adoption_score: row.adoption_score,
          safe_usage_pct: row.safe_usage_pct,
          productivity_lift: row.productivity_lift,
          active_learners: row.active_learners,
          updated_at: row.updated_at,
        },
        { onConflict: "department" }
      );
      if (error) throw new Error(`department_adoption: ${error.message}`);
    }

    const { error: metaError } = await admin.from("app_metadata").upsert(
      {
        key: SEED_KEY,
        value: { seeded: true, seeded_at: new Date().toISOString() },
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );
    if (metaError) throw new Error(`app_metadata: ${metaError.message}`);

    return { success: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown seed error";
    return { success: false, error: message };
  }
}

export async function ensurePlatformSeeded(): Promise<void> {
  if (await isPlatformSeeded()) return;
  await seedPlatform();
}
