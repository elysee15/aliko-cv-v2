"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";

import { cn } from "@aliko/ui";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  SidebarTrigger,
} from "@aliko/ui/sidebar";

import { PRO_PAUSED } from "~/features/entitlements";
import type { NavItem } from "../models/nav-items";
import type { AppUser, Quota } from "../models/app-user";
import { navGroups } from "../models/nav-items";
import { UserMenu } from "./user-menu";

interface AppSidebarProps {
  user: AppUser;
  quota: Quota;
}

function NavList({ items, pathname }: { items: NavItem[]; pathname: string }) {
  return (
    <SidebarMenu className="group-data-[collapsible=icon]:items-center">
      {items.map((item) => {
        const isActive = pathname.startsWith(item.href);

        return (
          <SidebarMenuItem key={item.href} className="relative">
            {isActive ? (
              <span
                aria-hidden
                className="bg-sidebar-primary absolute top-1.5 bottom-1.5 -left-2 w-0.5 rounded-full group-data-[collapsible=icon]:hidden"
              />
            ) : null}
            <SidebarMenuButton
              asChild
              isActive={isActive}
              tooltip={item.label}
              className={cn(
                "text-muted-foreground relative h-9 rounded-sm text-[13px] font-medium [&>svg]:size-[13px]",
                "group-data-[collapsible=icon]:size-9! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!",
                "hover:bg-muted hover:text-foreground",
                "data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground",
              )}
            >
              <Link href={item.href}>
                <item.icon />
                <span className="group-data-[collapsible=icon]:hidden">
                  {item.label}
                </span>
              </Link>
            </SidebarMenuButton>
            {item.badge ? (
              <SidebarMenuBadge className="bg-sidebar-primary text-sidebar-primary-foreground peer-data-[active=true]/menu-button:text-sidebar-primary-foreground peer-hover/menu-button:text-sidebar-primary-foreground h-5 min-w-5 justify-center rounded-full px-1.5 text-[11px] font-medium tabular-nums">
                {item.badge}
              </SidebarMenuBadge>
            ) : null}
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}

function QuotaCard({ quota }: { quota: Quota }) {
  const ratio = Math.min(quota.used / Math.max(quota.limit, 1), 1);

  return (
    <div className="border-sidebar-border bg-background rounded-lg border p-3 group-data-[collapsible=icon]:hidden">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-foreground font-mono text-[11px] tracking-[0.06em] uppercase">
          {quota.label}
        </p>
        <p className="text-muted-foreground text-[13px] tabular-nums">
          {quota.used} / {quota.limit} {quota.unit}
        </p>
      </div>

      <div
        role="progressbar"
        aria-valuenow={quota.used}
        aria-valuemin={0}
        aria-valuemax={quota.limit}
        aria-label={`${quota.label} : ${quota.used} sur ${quota.limit} ${quota.unit}`}
        className="bg-muted mt-2.5 h-1 w-full overflow-hidden rounded-full"
      >
        <div
          className="bg-primary h-full rounded-full"
          style={{ width: `${ratio * 100}%` }}
        />
      </div>

      <Link
        href="/parametres/abonnement"
        className="text-primary mt-2.5 inline-flex items-center gap-1 text-[13px] font-medium"
      >
        Passer à Aliko Pro
        <ArrowRight className="size-3.5" />
      </Link>
    </div>
  );
}

export function AppSidebar({ user, quota }: AppSidebarProps) {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon" hoverExpand className="border-sidebar-border">
      <SidebarHeader className="border-sidebar-border h-16 flex-row items-center justify-between border-b px-4 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
        <Link
          href="/accueil"
          className="flex items-center gap-2.5 outline-none"
          aria-label="Aliko — accueil"
        >
          <span className="bg-primary text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-md text-[15px] font-semibold">
            A
          </span>
          <span className="text-foreground text-base font-semibold group-data-[collapsible=icon]:hidden">
            Aliko
          </span>
        </Link>
        <SidebarTrigger className="text-muted-foreground hover:text-foreground size-8 group-data-[collapsible=icon]:hidden" />
      </SidebarHeader>

      <SidebarContent className="px-2 py-2 group-data-[collapsible=icon]:px-0">
        {navGroups.map((group, index) => (
          <SidebarGroup
            key={group.label ?? `group-${index}`}
            className="py-1 group-data-[collapsible=icon]:px-0"
          >
            {group.label ? (
              <SidebarGroupLabel className="text-muted-foreground h-7 px-2 font-mono text-[11px] tracking-[0.06em] uppercase group-data-[collapsible=icon]:hidden">
                {group.label}
              </SidebarGroupLabel>
            ) : null}
            <SidebarGroupContent>
              <NavList items={group.items} pathname={pathname} />
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="gap-3 px-2 pb-3 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-0">
        {user.plan === "Gratuit" && !PRO_PAUSED ? (
          <QuotaCard quota={quota} />
        ) : null}

        <SidebarSeparator className="mx-0" />
        <UserMenu user={user} variant="sidebar" />
      </SidebarFooter>
    </Sidebar>
  );
}
