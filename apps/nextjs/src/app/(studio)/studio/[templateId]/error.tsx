"use client";

import { StudioMessage } from "../_components/studio-message";

/** Chargement impossible (stockage illisible, données corrompues…). */
export default function StudioError(props: { reset: () => void }) {
  return (
    <StudioMessage
      title="Le Studio n’a pas pu se charger"
      body="Ton travail enregistré sur cet appareil n’est pas touché. Réessaie ; si le problème revient, retourne à l’application."
      onRetry={props.reset}
    />
  );
}
