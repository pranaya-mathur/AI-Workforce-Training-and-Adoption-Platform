"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  FlaskConical,
  HelpCircle,
  Home,
  Layers,
  Map,
  Menu,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import type { Profile } from "@/lib/types/database";

const ICONS = {
  Home,
  Map,
  FlaskConical,
  Layers,
  HelpCircle,
  BarChart3,
} as const;

interface MobileNavProps {
  profile: Profile | null;
}

export function MobileNav({ profile }: MobileNavProps) {
  const pathname = usePathname();
  const showReports = profile?.is_manager || profile?.is_admin;

  return (
    <Sheet>
      <SheetTrigger className="inline-flex lg:hidden">
        <Button variant="ghost" size="icon" type="button">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 p-0">
        <SheetHeader className="border-b p-4">
          <SheetTitle className="flex items-center gap-2">
            <Sparkles className="size-5 text-primary" />
            AetherAI
          </SheetTitle>
        </SheetHeader>
        <nav className="space-y-1 p-4">
          {NAV_ITEMS.filter((item) => !item.managerOnly || showReports).map((item) => {
            const Icon = ICONS[item.icon as keyof typeof ICONS];
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                )}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
