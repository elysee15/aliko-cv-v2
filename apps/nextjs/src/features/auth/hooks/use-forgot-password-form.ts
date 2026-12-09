"use client";

import { useState } from "react";
import { useForm } from "@tanstack/react-form";

import { authClient } from "~/shared/auth/client";

/**
 * Le formulaire ne dit jamais si l'adresse existe : la même phrase part dans
 * les deux cas, sans quoi n'importe qui pourrait tester des adresses une à une.
 */
export function useForgotPasswordForm() {
  const [sentTo, setSentTo] = useState<string | null>(null);

  const form = useForm({
    defaultValues: { email: "" },
    onSubmit: async ({ value }) => {
      const email = value.email.trim();

      /**
       * Le résultat de l'appel n'est volontairement pas lu : qu'il réussisse,
       * qu'il échoue ou que l'adresse soit inconnue, l'écran suivant est le
       * même. Afficher une erreur ici reviendrait à confirmer l'existence du
       * compte, et à offrir un oracle pour énumérer les adresses.
       */
      await authClient.requestPasswordReset({
        email,
        redirectTo: "/reinitialiser-mot-de-passe",
      });

      setSentTo(email);
    },
  });

  return { form, sentTo, retry: () => setSentTo(null) };
}
