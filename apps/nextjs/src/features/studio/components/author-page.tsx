"use client";

import Link from "next/link";

import { Button } from "@aliko/ui/button";
import { Skeleton } from "@aliko/ui/skeleton";

import { useAuthorPage } from "../hooks/use-author-page";
import { TemplateThumb } from "./template-thumb";

/** Page auteur : ses modèles publiés, chacun vers sa fiche. */
export function AuthorPage({ authorId }: { authorId: string }) {
  const a = useAuthorPage(authorId);

  if (a.loading) return <Skeleton className="h-64 w-full" />;
  if (!a.authorName)
    return (
      <div className="rounded-lg border p-6">
        <p className="font-medium">Aucun modèle publié</p>
        <p className="text-muted-foreground mt-1 text-sm">
          Cet auteur n’a pas de modèle dans la galerie.
        </p>
        <Button variant="outline" size="sm" className="mt-4" asChild>
          <Link href="/modeles">Retour aux modèles</Link>
        </Button>
      </div>
    );

  return (
    <>
      <h1 className="text-2xl font-semibold">{a.authorName}</h1>
      <p className="text-muted-foreground mt-1 text-sm tabular-nums">
        {a.items.length} modèle{a.items.length > 1 ? "s" : ""} publié
        {a.items.length > 1 ? "s" : ""}
      </p>
      <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {a.items.map((item) => {
          const stats = a.statsOf(item.id);
          return (
            <li key={item.id} className="overflow-hidden rounded-lg border">
              <Link href={`/modeles/${item.id}`} className="block hover:opacity-90">
                <TemplateThumb template={item} />
                <div className="p-3">
                  <p className="truncate font-medium">{item.name}</p>
                  <p className="text-muted-foreground text-xs tabular-nums">
                    {stats.average === null ? "Pas encore noté" : `${stats.average}/5`} ·{" "}
                    {item.uses} utilisation{item.uses > 1 ? "s" : ""}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
