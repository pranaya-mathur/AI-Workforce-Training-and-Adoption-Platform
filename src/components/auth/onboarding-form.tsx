"use client";

import { useActionState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { completeOnboarding } from "@/actions/profile";
import { USER_ROLES, DEPARTMENTS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const selectClassName = cn(
  "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none",
  "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
  "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
  "md:text-sm dark:bg-input/30"
);

interface OnboardingFormProps {
  defaultFullName?: string;
}

export function OnboardingForm({ defaultFullName = "" }: OnboardingFormProps) {
  const [state, formAction, isPending] = useActionState(completeOnboarding, null);

  return (
    <Card className="mx-auto w-full max-w-lg border-primary/20 shadow-lg">
      <CardHeader className="text-center">
        <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-xl bg-primary/10">
          <Sparkles className="size-6 text-primary" />
        </div>
        <CardTitle className="text-2xl">Welcome to AetherAI</CardTitle>
        <CardDescription>
          Tell us about your role so we can personalize your learning path
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="full_name">Full Name</Label>
            <Input
              id="full_name"
              name="full_name"
              placeholder="Your name"
              defaultValue={defaultFullName}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="role">Your Role</Label>
            <select id="role" name="role" required defaultValue="" className={selectClassName}>
              <option value="" disabled>
                Select your role
              </option>
              {USER_ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="department">Department</Label>
            <select
              id="department"
              name="department"
              required
              defaultValue=""
              className={selectClassName}
            >
              <option value="" disabled>
                Select your department
              </option>
              {DEPARTMENTS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="company">Company</Label>
            <Input id="company" name="company" placeholder="Aether Corp" defaultValue="Aether Corp" />
          </div>

          {state?.error && (
            <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {state.error}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
            Start Learning
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
