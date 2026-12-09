"use client";

import { authClient } from "~/shared/auth/client";

/** L'utilisateur connecté, tel qu'il signe ses publications et ses avis ; `null` tant que la session charge. */
export function useAuthor(): { id: string; name: string } | null {
  const { data } = authClient.useSession();
  if (!data) return null;
  const trimmed = data.user.name.trim();
  const name = trimmed.length > 0 ? trimmed : data.user.email.split("@")[0];
  if (!name) return { id: data.user.id, name: "Anonyme" };
  return { id: data.user.id, name: name.slice(0, 80) };
}
