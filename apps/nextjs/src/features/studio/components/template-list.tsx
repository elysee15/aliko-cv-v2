"use client";

import Link from "next/link";
import { Copy, FileCheck, MoreHorizontal, Trash2 } from "lucide-react";

import type { Template } from "@aliko/validators/studio";
import { Badge } from "@aliko/ui/badge";
import { Button } from "@aliko/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@aliko/ui/dropdown-menu";
import { Skeleton } from "@aliko/ui/skeleton";

import { useTemplates } from "../hooks/use-templates";

export function CreateTemplateButton() {
  const t = useTemplates();
  return (
    <Button onClick={() => void t.create()} disabled={t.loading}>
      Créer un modèle
    </Button>
  );
}

/** Onglet « Mes modèles » : état (Brouillon, Publié pour moi, Communauté) et statistiques. */
export function MyTemplates() {
  const t = useTemplates();

  if (t.loading) return <Skeleton className="h-16 w-full" />;
  if (t.templates.length === 0)
    return (
      <div className="rounded-lg border p-6">
        <p className="font-medium">Créer ton premier modèle</p>
        <p className="text-muted-foreground mt-1 text-sm">
          Compose un modèle de CV dans le Studio, ou duplique un modèle « Par
          Aliko » depuis sa fiche.{" "}
          <span className="lg:hidden">Le Studio demande un ordinateur.</span>
        </p>
      </div>
    );
  return (
    <ul className="divide-y rounded-lg border">
      {t.templates.map((tpl) => {
        const community = t.communityOf(tpl.id);
        return (
          <li key={tpl.id} className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{tpl.name}</p>
              {community && (
                <p className="text-muted-foreground text-xs tabular-nums">
                  {community.uses} utilisation{community.uses > 1 ? "s" : ""} ·{" "}
                  {community.saves} enregistrement
                  {community.saves > 1 ? "s" : ""} ·{" "}
                  {community.average === null
                    ? "pas encore noté"
                    : `${community.average}/5 (${community.count} avis)`}
                </p>
              )}
            </div>
            {t.appliedId === tpl.id && <AppliedBadge />}
            <Badge variant="outline">
              {community
                ? "Communauté"
                : tpl.status === "published"
                  ? "Publié pour moi"
                  : "Brouillon"}
            </Badge>
            <span className="text-muted-foreground hidden text-xs tabular-nums sm:inline">
              {new Date(tpl.updatedAt).toLocaleDateString("fr-FR")}
            </span>
            {community && (
              <Button variant="ghost" size="sm" asChild>
                <Link href={`/modeles/${tpl.id}`}>Fiche</Link>
              </Button>
            )}
            <Button variant="outline" size="sm" asChild>
              <Link href={`/studio/${tpl.id}`}>Ouvrir dans le Studio</Link>
            </Button>
            <TemplateMenu
              template={tpl}
              onDuplicate={t.duplicate}
              onApply={t.apply}
              onRemove={t.remove}
            />
          </li>
        );
      })}
    </ul>
  );
}

function AppliedBadge() {
  return (
    <Badge variant="outline" className="hidden sm:inline-flex">
      Appliqué à mon CV
    </Badge>
  );
}

function TemplateMenu(props: {
  template: Template;
  onDuplicate: (t: Template) => Promise<void>;
  onApply: (t: Template) => Promise<unknown>;
  onRemove: (t: Template) => Promise<void>;
}) {
  const { template } = props;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Actions sur ${template.name}`}
        >
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => void props.onApply(template)}>
          <FileCheck />
          Appliquer à mon CV
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => void props.onDuplicate(template)}>
          <Copy />
          Dupliquer
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onSelect={() => void props.onRemove(template)}
        >
          <Trash2 />
          Supprimer
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
