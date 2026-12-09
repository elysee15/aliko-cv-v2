"use client";

import { useState } from "react";

import { authClient } from "~/shared/auth/client";
import { toastAuthError } from "../utils/form-errors";

/**
 * `pending` reste vrai une fois lancé : la redirection Google prend une
 * seconde ou deux, et un second clic entre-temps relancerait un flux OAuth
 * concurrent.
 */
export function useGoogleSignIn(callbackURL = "/") {
  const [pending, setPending] = useState(false);

  function signIn() {
    setPending(true);
    void authClient.signIn
      .social({ provider: "google", callbackURL })
      .then((result) => {
        if (result.error) {
          toastAuthError(result.error);
          setPending(false);
        }
      })
      .catch(() => {
        toastAuthError();
        setPending(false);
      });
  }

  return { pending, signIn };
}
