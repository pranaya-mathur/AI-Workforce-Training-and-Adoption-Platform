import { MobileNav } from "@/components/layout/mobile-nav";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Badge } from "@/components/ui/badge";
import type { Profile } from "@/lib/types/database";

interface AppHeaderProps {
  title: string;
  description?: string;
  profile: Profile | null;
}

export function AppHeader({ title, description, profile }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-4 px-4 lg:px-8">
        <div className="flex items-center gap-3">
          <MobileNav profile={profile} />
          <div>
            <h1 className="text-lg font-semibold tracking-tight lg:text-xl">{title}</h1>
            {description && (
              <p className="hidden text-sm text-muted-foreground sm:block">{description}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {profile?.is_manager && (
            <Badge variant="secondary" className="hidden sm:inline-flex">
              Manager
            </Badge>
          )}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
