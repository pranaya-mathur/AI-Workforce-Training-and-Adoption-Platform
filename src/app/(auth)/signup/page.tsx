import Link from "next/link";
import { Sparkles } from "lucide-react";
import { AuthForm } from "@/components/auth/auth-form";
import { isDemoMode } from "@/lib/config";

export default function SignupPage() {
  return (
    <div className="flex min-h-screen">
      <div className="hidden w-1/2 bg-gradient-to-br from-accent via-primary/80 to-primary lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="flex items-center gap-3 text-primary-foreground">
          <div className="flex size-10 items-center justify-center rounded-xl bg-white/20">
            <Sparkles className="size-6" />
          </div>
          <span className="text-xl font-bold">AetherAI</span>
        </div>
        <div className="text-primary-foreground">
          <h1 className="text-4xl font-bold leading-tight">
            Start your AI literacy journey
          </h1>
          <p className="mt-4 text-lg text-primary-foreground/80">
            Join thousands of professionals mastering safe, effective AI usage across every department.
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
            <h2 className="text-2xl font-bold">Create your account</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Get started with personalized AI training for your role
            </p>
          </div>

          <AuthForm mode="signup" demoMode={isDemoMode()} />

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
