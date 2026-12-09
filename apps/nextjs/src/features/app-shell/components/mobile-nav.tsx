"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@aliko/ui";

import { mobileNav } from "../models/nav-items";

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigation principale"
      className="border-border bg-background fixed inset-x-0 bottom-0 z-30 flex h-14 items-stretch border-t lg:hidden"
    >
      {mobileNav.map((item) => {
        const isActive = pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "relative flex flex-1 flex-col items-center justify-center gap-1",
              isActive ? "text-primary" : "text-muted-foreground",
            )}
          >
            <item.icon className="size-6" />
            <span className="font-mono text-[11px] tracking-[0.06em] uppercase">
              {item.label}
            </span>
            {item.badge ? (
              <span className="bg-primary text-primary-foreground absolute top-1.5 right-[calc(50%-1.25rem)] flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] tabular-nums">
                {item.badge}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
