"use client";

import { useRouter } from "next/navigation";
import { useForm } from "@tanstack/react-form";

import { authClient } from "~/shared/auth/client";
import { toastAuthError } from "../utils/form-errors";

export function useLoginForm() {
  const router = useRouter();

  return useForm({
    defaultValues: { email: "", password: "", remember: true },
    onSubmit: async ({ value }) => {
      const { error } = await authClient.signIn.email({
        email: value.email.trim(),
        password: value.password,
        rememberMe: value.remember,
      });

      if (error) {
        toastAuthError(error);
        return;
      }

      // `refresh()` est indispensable : les composants serveur ont déjà rendu
      // une page sans session, et seule une revalidation les remet à jour.
      router.push("/");
      router.refresh();
    },
  });
}
