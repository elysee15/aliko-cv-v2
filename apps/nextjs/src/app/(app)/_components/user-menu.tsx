"use client";

import { useRouter } from "next/navigation";
import { LogOut, Settings, User } from "lucide-react";

import { cn } from "@aliko/ui";
import { Avatar, AvatarFallback, AvatarImage } from "@aliko/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@aliko/ui/dropdown-menu";

import type { AppUser } from "./types";
import { authClient } from "~/auth/client";

interface UserMenuProps {
  user: AppUser;
  variant: "sidebar" | "topbar";
}

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function UserMenu({ user, variant }: UserMenuProps) {
  const router = useRouter();

  const signOut = async () => {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  };

  const menu = (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "ring-offset-background focus-visible:ring-ring flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-[3px]",
          variant === "sidebar"
            ? "hover:bg-muted min-w-0 flex-1 px-1 py-1 text-left"
            : "hover:bg-muted h-9 px-1.5",
        )}
      >
        <Avatar className="size-8">
          {user.image ? <AvatarImage src={user.image} alt="" /> : null}
          <AvatarFallback className="bg-secondary text-secondary-foreground text-[11px] font-medium">
            {initials(user.name)}
          </AvatarFallback>
        </Avatar>
        <span
          className={cn(
            "min-w-0 flex-1",
            variant === "sidebar"
              ? "group-data-[collapsible=icon]:hidden"
              : "sr-only",
          )}
        >
          <span className="flex items-center gap-1.5">
            <span className="text-foreground truncate text-[13px] font-medium">
              {user.name}
            </span>
            {user.plan === "Pro" ? (
              <span className="bg-sidebar-accent text-sidebar-accent-foreground shrink-0 rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none tracking-[0.06em] uppercase">
                Pro
              </span>
            ) : null}
          </span>
          <span className="text-muted-foreground mt-0.5 block truncate text-[12px]">
            {user.role}
          </span>
        </span>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56 [&_[data-slot=dropdown-menu-item]]:text-[13px]">
        <div className="px-2 py-1.5">
          <p className="text-foreground truncate text-[13px] font-medium">
            {user.name}
          </p>
          <p className="text-muted-foreground truncate text-[13px]">
            {user.email}
          </p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push("/parametres")}>
          <User className="size-[13px]" />
          Mon compte
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push("/parametres")}>
          <Settings className="size-[13px]" />
          Paramètres
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => void signOut()}>
          <LogOut className="size-[13px]" />
          Se déconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  if (variant === "topbar") {
    return menu;
  }

  return (
    <div className="border-sidebar-border bg-background flex items-center gap-1 rounded-lg border p-1.5 group-data-[collapsible=icon]:border-transparent group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0">
      {menu}
      <button
        type="button"
        onClick={() => void signOut()}
        aria-label="Se déconnecter"
        className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring flex size-8 shrink-0 items-center justify-center rounded-md outline-none focus-visible:ring-[3px] group-data-[collapsible=icon]:hidden"
      >
        <LogOut className="size-4" />
      </button>
    </div>
  );
}
