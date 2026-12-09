import Link from "next/link";

import { Button } from "@aliko/ui/button";

/** Message plein écran : erreur, modèle introuvable, renvoi mobile. */
export function StudioMessage(props: {
  title: string;
  body: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <main
      className={`flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center ${props.className ?? ""}`}
    >
      <h1 className="text-xl font-semibold">{props.title}</h1>
      <p className="text-muted-foreground max-w-md text-sm">{props.body}</p>
      <div className="flex gap-2">
        {props.onRetry && (
          <Button variant="outline" onClick={props.onRetry}>
            Réessayer
          </Button>
        )}
        <Button asChild>
          <Link href="/modeles">Retour à l’application</Link>
        </Button>
      </div>
    </main>
  );
}
