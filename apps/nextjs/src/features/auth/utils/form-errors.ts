import type { AnyFieldApi } from "@tanstack/react-form";

import { toast } from "@aliko/ui/toast";

import { authErrorMessage } from "./auth-errors";

/**
 * Le message n'apparaît qu'une fois le champ quitté : on ne corrige pas en
 * cours de frappe. `show` force l'affichage pour un champ jamais touché qu'une
 * soumission vient pourtant de recaler — typiquement une case à cocher.
 */
export function messageFor(
  field: AnyFieldApi,
  show = field.state.meta.isTouched,
): string | undefined {
  if (!show || field.state.meta.isValid) return undefined;

  const [first] = field.state.meta.errors as unknown[];
  if (typeof first === "string") return first;
  if (first !== null && typeof first === "object" && "message" in first) {
    const { message } = first as { message?: unknown };
    return typeof message === "string" ? message : undefined;
  }
  return undefined;
}

/**
 * L'erreur qui ne vise aucun champ en particulier : identifiants refusés,
 * réseau coupé, lien périmé. Elle part en toast, et dure plus longtemps que
 * la valeur par défaut : on vient d'échouer à entrer, la phrase doit tenir le
 * temps d'être lue et le geste d'être repris.
 */
export function toastAuthError(error?: { code?: string; status?: number }) {
  toast.error(authErrorMessage(error), { duration: 10000 });
}
