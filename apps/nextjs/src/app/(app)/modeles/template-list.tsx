"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLiveQuery } from "@tanstack/react-db";

import { Badge } from "@aliko/ui/badge";
import { Button } from "@aliko/ui/button";
import { Skeleton } from "@aliko/ui/skeleton";
import { toast } from "@aliko/ui/toast";

import { newTemplate, templateCollection } from "~/studio/store";
import { useMounted } from "~/studio/use-mounted";

/** shortcut: liste locale seulement ; modèles de base et « Appliquer à un CV » viennent avec le lot 03. */
export function TemplateList() {
  const router = useRouter();
  const mounted = useMounted();
  const { data, isReady } = useLiveQuery(
    (q) =>
      q
        .from({ t: templateCollection })
        .orderBy(({ t }) => t.updatedAt, "desc"),
  );

  async function create() {
    const template = newTemplate();
    try {
      await templateCollection.insert(template).when("settled");
      router.push(`/studio/${template.id}`);
    } catch {
      toast.error("Création impossible : le stockage de l’appareil a refusé l’enregistrement.");
    }
  }

  const loading = !mounted || !isReady;
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Modèles</h1>
        <Button onClick={() => void create()} disabled={loading}>
          Créer un modèle
        </Button>
      </div>
      <h2 className="text-muted-foreground mt-8 text-xs font-semibold uppercase tracking-wide">
        Mes modèles
      </h2>
      {loading ? (
        <Skeleton className="mt-3 h-16 w-full" />
      ) : data.length === 0 ? (
        <div className="mt-3 rounded-lg border p-6">
          <p className="font-medium">Créer ton premier modèle</p>
          <p className="text-muted-foreground mt-1 text-sm">
            Compose un modèle de CV dans le Studio. <span className="lg:hidden">Le Studio demande un ordinateur.</span>
          </p>
        </div>
      ) : (
        <ul className="mt-3 divide-y rounded-lg border">
          {data.map((t) => (
            <li key={t.id} className="flex items-center gap-3 px-4 py-3">
              <span className="min-w-0 flex-1 truncate font-medium">{t.name}</span>
              <Badge variant="outline">{t.status === "published" ? "Publié" : "Brouillon"}</Badge>
              <span className="text-muted-foreground hidden text-xs tabular-nums sm:inline">
                {new Date(t.updatedAt).toLocaleDateString("fr-FR")}
              </span>
              <Button variant="outline" size="sm" asChild>
                <Link href={`/studio/${t.id}`}>Ouvrir dans le Studio</Link>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
