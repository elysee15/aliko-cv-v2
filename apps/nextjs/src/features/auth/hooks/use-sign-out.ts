"use client";

import { useRouter } from "next/navigation";

import { authClient } from "~/shared/auth/client";

export function useSignOut() {
  const router = useRouter();

  return async () => {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  };
}
