import { SidebarInset, SidebarProvider } from "@aliko/ui/sidebar";

import { getSession } from "~/auth/server";
import type { AppUser, Quota } from "./_components/types";
import { AppSidebar } from "./_components/app-sidebar";
import { AppTopbar } from "./_components/app-topbar";
import { MobileNav } from "./_components/mobile-nav";

export default async function AppLayout(props: { children: React.ReactNode }) {
  const session = await getSession();

  const user: AppUser = {
    name: session?.user.name ?? "Invité",
    email: session?.user.email ?? "invite@aliko.fr",
    image: session?.user.image,
    plan: "Gratuit",
    role: "Candidat",
  };

  const quota: Quota = {
    label: "Offre gratuite",
    used: 1,
    limit: 1,
    unit: "CV",
  };

  return (
    <SidebarProvider
      style={{ "--sidebar-width": "16.25rem" } as React.CSSProperties}
    >
      <AppSidebar user={user} quota={quota} />
      <SidebarInset className="bg-background min-w-0">
        <AppTopbar user={user} />
        <main className="flex-1 px-4 pt-6 pb-20 lg:px-8 lg:pt-8 lg:pb-12">
          {props.children}
        </main>
        <MobileNav />
      </SidebarInset>
    </SidebarProvider>
  );
}
