"use client";

import type { ReactNode } from "react";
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

const SectionTitle = (props: { children: ReactNode }) => (
  <h2 className="text-muted-foreground mt-8 text-xs font-semibold tracking-wide uppercase">
    {props.children}
  </h2>
);

export function TemplateList() {
  const t = useTemplates();

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Modèles</h1>
        <Button onClick={() => void t.create()} disabled={t.loading}>
          Créer un modèle
        </Button>
      </div>
      <SectionTitle>Modèles de base</SectionTitle>
      <ul className="mt-3 divide-y rounded-lg border">
        {t.baseTemplates.map((tpl) => (
          <li key={tpl.id} className="flex items-center gap-3 px-4 py-3">
            <span className="min-w-0 flex-1 truncate font-medium">
              {tpl.name}
            </span>
            {t.appliedId === tpl.id && <AppliedBadge />}
            <Button
              variant="ghost"
              size="sm"
              disabled={t.loading}
              onClick={() => void t.apply(tpl)}
            >
              Appliquer à mon CV
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={t.loading}
              onClick={() => void t.duplicate(tpl)}
            >
              Dupliquer dans le Studio
            </Button>
          </li>
        ))}
      </ul>
      <SectionTitle>Mes modèles</SectionTitle>
      {t.loading ? (
        <Skeleton className="mt-3 h-16 w-full" />
      ) : t.templates.length === 0 ? (
        <div className="mt-3 rounded-lg border p-6">
          <p className="font-medium">Créer ton premier modèle</p>
          <p className="text-muted-foreground mt-1 text-sm">
            Compose un modèle de CV dans le Studio, ou duplique un modèle de
            base.{" "}
            <span className="lg:hidden">Le Studio demande un ordinateur.</span>
          </p>
        </div>
      ) : (
        <ul className="mt-3 divide-y rounded-lg border">
          {t.templates.map((tpl) => (
            <li key={tpl.id} className="flex items-center gap-3 px-4 py-3">
              <span className="min-w-0 flex-1 truncate font-medium">
                {tpl.name}
              </span>
              {t.appliedId === tpl.id && <AppliedBadge />}
              <Badge variant="outline">
                {tpl.status === "published" ? "Publié" : "Brouillon"}
              </Badge>
              <span className="text-muted-foreground hidden text-xs tabular-nums sm:inline">
                {new Date(tpl.updatedAt).toLocaleDateString("fr-FR")}
              </span>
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
          ))}
        </ul>
      )}
    </>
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
  onApply: (t: Template) => Promise<void>;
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
