"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Plus, Search } from "lucide-react";

import { Button } from "@aliko/ui/button";
import { ThemeToggle } from "@aliko/ui/theme";

import type { AppUser } from "../models/app-user";
import { navTitles } from "../models/nav-items";
import { UserMenu } from "./user-menu";

interface AppTopbarProps {
  user: AppUser;
}

function currentTitle(pathname: string): string {
  const entry = Object.entries(navTitles).find(([href]) =>
    pathname.startsWith(href),
  );
  return entry?.[1] ?? "Aliko";
}

export function AppTopbar({ user }: AppTopbarProps) {
  const pathname = usePathname();

  return (
    <header className="border-border bg-background sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b px-4 lg:px-8">
      <span className="text-foreground truncate text-base font-semibold lg:hidden">
        {currentTitle(pathname)}
      </span>

      <div className="hidden flex-1 md:flex">
        <label className="border-input focus-within:border-ring focus-within:ring-ring/50 flex h-9 w-full max-w-sm items-center gap-2 rounded-md border px-3 focus-within:ring-[3px]">
          <Search className="text-muted-foreground size-4 shrink-0" />
          <input
            type="search"
            placeholder="Rechercher une candidature, un CV…"
            className="placeholder:text-muted-foreground w-full bg-transparent text-sm outline-none"
          />
          <kbd className="text-muted-foreground font-mono text-[11px] tracking-[0.06em]">
            ⌘K
          </kbd>
        </label>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <Button asChild size="sm" className="h-9">
          <Link href="/candidatures/nouvelle">
            <Plus className="size-4" />
            <span className="hidden sm:inline">Nouvelle candidature</span>
          </Link>
        </Button>

        <Button variant="ghost" size="icon" className="relative size-9" asChild>
          <Link href="/candidatures" aria-label="Notifications">
            <Bell className="size-4" />
            <span className="bg-primary absolute top-2 right-2 size-1.5 rounded-full" />
          </Link>
        </Button>

        <ThemeToggle />

        <div className="lg:hidden">
          <UserMenu user={user} variant="topbar" />
        </div>
      </div>
    </header>
  );
}
