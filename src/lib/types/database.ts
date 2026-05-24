export type UserRole =
  | "marketing_manager"
  | "sales_executive"
  | "finance_analyst"
  | "operations_lead"
  | "software_engineer";

export type DepartmentType =
  | "marketing"
  | "sales"
  | "finance"
  | "operations"
  | "engineering"
  | "hr"
  | "legal"
  | "executive";

export type ModuleCategory = "safety" | "role_specific";

export interface LearningModule {
  id: string;
  title: string;
  description: string;
  category: ModuleCategory;
  duration_minutes: number;
  order: number;
  /** Rich markdown training material for the module detail page */
  content: string;
}

export interface LearningPath {
  id: string;
  role: UserRole;
  title: string;
  description: string;
  modules: LearningModule[];
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole | null;
  department: DepartmentType | null;
  company: string | null;
  is_manager: boolean;
  is_admin: boolean;
  onboarding_completed: boolean;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserProgress {
  id: string;
  user_id: string;
  module_id: string;
  completed: boolean;
  score: number | null;
  last_updated: string;
}

export interface DepartmentAdoption {
  id: string;
  department: DepartmentType;
  adoption_score: number;
  safe_usage_pct: number;
  productivity_lift: number;
  active_learners: number;
  updated_at: string;
}

export interface TeamMemberProgress {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  role: UserRole | null;
  department: DepartmentType | null;
  progress_pct: number;
  safe_usage_pct: number;
  productivity_lift: number;
  modules_completed: number;
  total_modules: number;
  last_active: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  title: string;
  module_id?: string;
  role?: UserRole;
  questions: QuizQuestion[];
}

export interface Scenario {
  id: string;
  title: string;
  role: UserRole | "all";
  difficulty: "beginner" | "intermediate" | "advanced";
  description: string;
  context: string;
  /** Task the learner must complete */
  challenge: string;
  /** Ideal AI usage pattern and enterprise-safe response */
  ideal_response: string;
}

export interface ModuleContentSection {
  title: string;
  points: string[];
}

export interface ModuleDetailedContent {
  overview: string;
  sections: ModuleContentSection[];
  key_takeaways: string[];
  compliance_notes?: string[];
}

export interface PromptExampleFeedback {
  safety_score: number;
  effectiveness_score: number;
  suggestions: string[];
  safety_notes: string[];
}

export interface PromptExample {
  id: string;
  role: UserRole;
  title: string;
  scenario: string;
  good_prompt: string;
  bad_prompt: string;
  expected_feedback: {
    good: PromptExampleFeedback;
    bad: PromptExampleFeedback;
  };
}

export interface PromptFeedback {
  safety_score: number;
  effectiveness_score: number;
  suggestions: string[];
  rewritten_prompt: string;
  safety_notes: string[];
}

/** Groq-powered prompt lab evaluation response */
export interface GroqPromptFeedback {
  safety_score: number;
  effectiveness_score: number;
  safety_issues: string[];
  effectiveness_feedback: string[];
  improvement_suggestions: string[];
  rewritten_prompt: string;
  overall_feedback: string;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & { id: string; email: string };
        Update: Partial<Profile>;
        Relationships: [];
      };
      learning_paths: {
        Row: LearningPath;
        Insert: Omit<LearningPath, "id"> & { id?: string };
        Update: Partial<LearningPath>;
        Relationships: [];
      };
      user_progress: {
        Row: UserProgress;
        Insert: Omit<UserProgress, "id" | "last_updated"> & {
          id?: string;
          last_updated?: string;
        };
        Update: Partial<UserProgress>;
        Relationships: [];
      };
      department_adoption: {
        Row: DepartmentAdoption;
        Insert: Omit<DepartmentAdoption, "id" | "updated_at"> & {
          id?: string;
          updated_at?: string;
        };
        Update: Partial<DepartmentAdoption>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      user_role: UserRole;
      department_type: DepartmentType;
    };
    CompositeTypes: Record<string, never>;
  };
}
