import { AppHeader } from "@/components/layout/app-header";
import { QuizSection } from "@/components/quiz/quiz-section";
import { getCurrentProfile } from "@/actions/auth";
import { getUserProgress } from "@/actions/progress";
import { fetchQuizByRole } from "@/actions/content";
import { USER_ROLES } from "@/lib/constants";
import { quizzes } from "@/lib/demo-data";
import type { UserRole } from "@/lib/types/database";

export default async function QuizzesPage() {
  const profile = await getCurrentProfile();
  const progress = await getUserProgress();
  const role = profile?.role ?? "marketing_manager";
  const quiz = await fetchQuizByRole(role);

  const quizCounts = Object.fromEntries(
    USER_ROLES.map((r) => [r.value, quizzes[r.value].length])
  ) as Record<UserRole, number>;

  return (
    <>
      <AppHeader
        title="Knowledge Quizzes"
        description="Role-specific AI competency assessments with instant feedback"
        profile={profile}
      />
      <div className="p-4 lg:p-8">
        <QuizSection
          defaultRole={role}
          initialQuiz={quiz}
          quizCounts={quizCounts}
          progress={progress}
        />
      </div>
    </>
  );
}
