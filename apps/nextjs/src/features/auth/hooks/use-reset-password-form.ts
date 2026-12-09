"use client";

import { useRouter } from "next/navigation";
import { useForm } from "@tanstack/react-form";

import { toast } from "@aliko/ui/toast";
import { ResetPasswordSchema } from "@aliko/validators";

import { authClient } from "~/shared/auth/client";
import { toastAuthError } from "../utils/form-errors";

export function useResetPasswordForm(token: string | undefined) {
  const router = useRouter();

  return useForm({
    defaultValues: { password: "", confirmation: "" },
    validators: { onSubmit: ResetPasswordSchema },
    onSubmit: async ({ value }) => {
      if (!token) return;

      const { error } = await authClient.resetPassword({
        newPassword: value.password,
        token,
      });

      if (error) {
        toastAuthError(error);
        return;
      }

      toast.success("Mot de passe modifié", {
        description: "Connectez-vous avec votre nouveau mot de passe.",
      });
      router.push("/login");
    },
  });
}
