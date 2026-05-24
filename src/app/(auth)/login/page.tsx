import Link from "next/link";
import { Sparkles } from "lucide-react";
import { AuthForm } from "@/components/auth/auth-form";
import { isDemoMode } from "@/lib/config";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen">
      <div className="hidden w-1/2 bg-gradient-to-br from-primary via-primary/90 to-accent lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="flex items-center gap-3 text-primary-foreground">
          <div className="flex size-10 items-center justify-center rounded-xl bg-white/20">
            <Sparkles className="size-6" />
          </div>
          <span className="text-xl font-bold">AetherAI</span>
        </div>
        <div className="text-primary-foreground">
          <h1 className="text-4xl font-bold leading-tight">
            Train your workforce for the AI era
          </h1>
          <p className="mt-4 text-lg text-primary-foreground/80">
            Role-based learning paths, safety-first modules, and real-time adoption analytics
            for enterprise teams.
          </p>
        </div>
        <p className="text-sm text-primary-foreground/60">
          © 2026 Aether Corp. Enterprise AI Training Platform.
        </p>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center p-6">
        <div className="mb-8 flex items-center gap-2 lg:hidden">
          <Sparkles className="size-6 text-primary" />
          <span className="text-xl font-bold">AetherAI</span>
        </div>

        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold">Welcome back</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Sign in to continue your AI learning journey
            </p>
          </div>

          <AuthForm mode="login" demoMode={isDemoMode()} />

          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="font-medium text-primary hover:underline">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
