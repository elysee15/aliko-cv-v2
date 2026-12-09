"use client";

import { useRouter } from "next/navigation";
import { useForm } from "@tanstack/react-form";

import { toast } from "@aliko/ui/toast";

import { authClient } from "~/shared/auth/client";
import { toastAuthError } from "../utils/form-errors";

export function useRegisterForm() {
  const router = useRouter();

  return useForm({
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      terms: false,
    },
    /**
     * L'adresse n'est pas vérifiée pour entrer : le compte est utilisable
     * immédiatement et le courrier de confirmation part en arrière-plan. On
     * amène donc l'utilisateur dans l'application, pas sur un écran d'attente.
     */
    onSubmit: async ({ value }) => {
      const { error } = await authClient.signUp.email({
        name: `${value.firstName.trim()} ${value.lastName.trim()}`,
        email: value.email.trim(),
        password: value.password,
      });

      if (error) {
        toastAuthError(error);
        return;
      }

      toast.success("Bienvenue sur Aliko", {
        description:
          "Un e-mail de confirmation vient de partir : vous pourrez ainsi récupérer votre mot de passe en cas d’oubli.",
      });

      router.push("/");
      router.refresh();
    },
  });
}
