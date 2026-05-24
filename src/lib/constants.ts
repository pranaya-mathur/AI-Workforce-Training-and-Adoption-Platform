import type {
  DepartmentType,
  UserRole,
} from "@/lib/types/database";

export const USER_ROLES: { value: UserRole; label: string; description: string }[] = [
  {
    value: "marketing_manager",
    label: "Marketing Manager",
    description: "Campaign strategy, content creation, and brand-safe AI usage",
  },
  {
    value: "sales_executive",
    label: "Sales Executive",
    description: "Outreach, proposals, CRM workflows, and client communication",
  },
  {
    value: "finance_analyst",
    label: "Finance Analyst",
    description: "Financial modeling, reporting, and compliance-aware analysis",
  },
  {
    value: "operations_lead",
    label: "Operations Lead",
    description: "Process automation, SOPs, and operational efficiency",
  },
  {
    value: "software_engineer",
    label: "Software Engineer",
    description: "Code generation, debugging, and secure development practices",
  },
];

export const DEPARTMENTS: { value: DepartmentType; label: string }[] = [
  { value: "marketing", label: "Marketing" },
  { value: "sales", label: "Sales" },
  { value: "finance", label: "Finance" },
  { value: "operations", label: "Operations" },
  { value: "engineering", label: "Engineering" },
  { value: "hr", label: "Human Resources" },
  { value: "legal", label: "Legal" },
  { value: "executive", label: "Executive" },
];

export const NAV_ITEMS: {
  href: string;
  label: string;
  icon: string;
  managerOnly?: boolean;
}[] = [
  { href: "/", label: "Home", icon: "Home" },
  { href: "/paths", label: "Paths", icon: "Map" },
  { href: "/lab", label: "Lab", icon: "FlaskConical" },
  { href: "/scenarios", label: "Scenarios", icon: "Layers" },
  { href: "/quizzes", label: "Quizzes", icon: "HelpCircle" },
  { href: "/reports", label: "Reports", icon: "BarChart3", managerOnly: true },
];
