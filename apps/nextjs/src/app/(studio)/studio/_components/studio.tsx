"use client";

import { eq, useLiveQuery } from "@tanstack/react-db";

import { Skeleton } from "@aliko/ui/skeleton";

import { templateCollection } from "~/studio/store";
import { useMounted } from "~/studio/use-mounted";
import { Editor } from "./editor";
import { StudioMessage } from "./studio-message";

export function Studio({ templateId }: { templateId: string }) {
  return (
    <>
      <StudioMessage
        className="lg:hidden"
        title="Le Studio n’est disponible que sur ordinateur"
        body="Composer un modèle demande un grand écran. Ouvre cette page depuis un ordinateur pour continuer."
      />
      <div className="hidden lg:block">
        <StudioLoader templateId={templateId} />
      </div>
    </>
  );
}

function StudioLoader({ templateId }: { templateId: string }) {
  const mounted = useMounted();
  const { data, isReady, isLoadingError } = useLiveQuery(
    (q) =>
      q
        .from({ t: templateCollection })
        .where(({ t }) => eq(t.id, templateId)),
  );

  if (isLoadingError) throw new Error("Lecture du stockage local impossible");
  if (!mounted || !isReady) return <StudioSkeleton />;

  const template = data[0];
  if (!template)
    return (
      <StudioMessage
        title="Modèle introuvable"
        body="Ce modèle n’existe pas sur cet appareil. Retrouve tes modèles dans l’application."
      />
    );
  // key : un autre modèle repart d'un historique neuf.
  return <Editor key={template.id} template={template} />;
}

export function StudioSkeleton() {
  return (
    <div className="flex h-dvh flex-col" aria-busy="true" aria-label="Chargement du Studio">
      <div className="flex h-14 items-center gap-3 border-b px-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="ml-auto h-8 w-32" />
      </div>
      <div className="flex min-h-0 flex-1">
        <div className="w-64 space-y-2 border-r p-4">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </div>
        <div className="bg-muted flex flex-1 justify-center overflow-hidden p-8">
          <Skeleton className="aspect-[210/297] h-full max-h-[1123px] bg-background" />
        </div>
        <div className="w-80 space-y-2 border-l p-4">
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}
