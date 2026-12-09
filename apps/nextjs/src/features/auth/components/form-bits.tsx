"use client";

import { EyeClosedIcon, EyeOpenIcon } from "@radix-ui/react-icons";

import { Button } from "@aliko/ui/button";

import { useGoogleSignIn } from "../hooks/use-google-sign-in";
import { GoogleMark } from "./google-mark";

export function RevealButton(props: { shown: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={props.onToggle}
      aria-pressed={props.shown}
      aria-label={
        props.shown ? "Masquer le mot de passe" : "Afficher le mot de passe"
      }
    >
      {props.shown ? <EyeClosedIcon /> : <EyeOpenIcon />}
    </button>
  );
}

export function GoogleButton(props: { label: string; callbackURL?: string }) {
  const { pending, signIn } = useGoogleSignIn(props.callbackURL);

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="h-11 w-full"
      disabled={pending}
      onClick={signIn}
    >
      <GoogleMark />
      {pending ? "Redirection vers Google…" : props.label}
    </Button>
  );
}
