"use client";

import Link from "next/link";
import { Star } from "lucide-react";

import { PRO_PAUSED } from "~/features/entitlements";
import type { GallerySort, GalleryTab } from "../utils/gallery";
import type { JobKey, StyleKey } from "@aliko/validators/studio";
import { JOBS, STYLES } from "@aliko/validators/studio";
import { cn } from "@aliko/ui";
import { Badge } from "@aliko/ui/badge";
import { Checkbox } from "@aliko/ui/checkbox";
import { Label } from "@aliko/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@aliko/ui/select";
import { Skeleton } from "@aliko/ui/skeleton";

import type { GalleryItem } from "../utils/gallery";
import { useGallery } from "../hooks/use-gallery";
import {
  JOB_LABELS,
  SORT_LABELS,
  STYLE_LABELS,
  TAB_LABELS,
} from "../models/community";
import { isFree } from "../utils/gallery";
import { CreateTemplateButton, MyTemplates } from "./template-list";
import { TemplateThumb } from "./template-thumb";

const ALL = "__all";
const TABS = Object.keys(TAB_LABELS) as (GalleryTab | "mine")[];

/** `/modeles` : galerie Tous / Par Aliko / Communauté, et mes modèles. */
export function Gallery() {
  const g = useGallery();

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Modèles</h1>
        <CreateTemplateButton />
      </div>
      <div role="tablist" aria-label="Modèles" className="mt-6 flex gap-1 border-b">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={g.tab === tab}
            onClick={() => g.setTab(tab)}
            className={cn(
              "-mb-px border-b-2 px-3 py-2 text-sm font-medium",
              g.tab === tab
                ? "border-foreground"
                : "text-muted-foreground hover:text-foreground border-transparent",
            )}
          >
            {TAB_LABELS[tab]}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="mt-4">
        {g.tab === "mine" ? (
          <MyTemplates />
        ) : (
          <>
            <Filters {...g} />
            <Results {...g} />
          </>
        )}
      </div>
    </>
  );
}

type G = ReturnType<typeof useGallery>;

function Filters({ filters, setFilters, sort, setSort }: G) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Select
        value={filters.job ?? ALL}
        onValueChange={(v) =>
          setFilters({ ...filters, job: v === ALL ? undefined : (v as JobKey) })
        }
      >
        <SelectTrigger inputSize="sm" className="w-40" aria-label="Métier">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Tous les métiers</SelectItem>
          {JOBS.map((j) => (
            <SelectItem key={j} value={j}>
              {JOB_LABELS[j]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={filters.style ?? ALL}
        onValueChange={(v) =>
          setFilters({
            ...filters,
            style: v === ALL ? undefined : (v as StyleKey),
          })
        }
      >
        <SelectTrigger inputSize="sm" className="w-36" aria-label="Style">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Tous les styles</SelectItem>
          {STYLES.map((s) => (
            <SelectItem key={s} value={s}>
              {STYLE_LABELS[s]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Toggle
        id="filter-robots"
        label="Compatible robots"
        checked={filters.robots}
        onChange={(robots) => setFilters({ ...filters, robots })}
      />
      {!PRO_PAUSED && (
        <Toggle
          id="filter-free"
          label="Gratuit"
          checked={filters.free}
          onChange={(free) => setFilters({ ...filters, free })}
        />
      )}
      <Select value={sort} onValueChange={(v) => setSort(v as GallerySort)}>
        <SelectTrigger inputSize="sm" className="ml-auto w-36" aria-label="Trier">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {(Object.keys(SORT_LABELS) as GallerySort[]).map((s) => (
            <SelectItem key={s} value={s}>
              {SORT_LABELS[s]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function Toggle(props: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <Checkbox
        id={props.id}
        checked={props.checked}
        onCheckedChange={(c) => props.onChange(c === true)}
      />
      <Label htmlFor={props.id} className="text-sm font-normal">
        {props.label}
      </Label>
    </div>
  );
}

function Results({ items, loading, failed, tab, statsOf }: G) {
  if (failed)
    return (
      <p className="text-destructive mt-6 text-sm">
        Lecture des modèles impossible sur cet appareil. Recharge la page pour
        réessayer.
      </p>
    );
  if (loading)
    return (
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="aspect-[210/330] w-full" />
        ))}
      </div>
    );
  if (items.length === 0)
    return (
      <div className="mt-6 rounded-lg border p-6">
        <p className="font-medium">Aucun modèle ici</p>
        <p className="text-muted-foreground mt-1 text-sm">
          {tab === "community"
            ? "Personne n’a encore publié de modèle pour la communauté. Publie le tien depuis le Studio."
            : "Aucun modèle ne correspond à ces filtres."}
        </p>
      </div>
    );
  return (
    <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => (
        <GalleryCard key={item.id} item={item} stats={statsOf(item.id)} />
      ))}
    </ul>
  );
}

function GalleryCard(props: {
  item: GalleryItem;
  stats: { average: number | null; count: number };
}) {
  const { item, stats } = props;
  return (
    <li className="overflow-hidden rounded-lg border">
      <Link href={`/modeles/${item.id}`} className="block hover:opacity-90">
        <TemplateThumb template={item} />
        <div className="space-y-1 p-3">
          <p className="truncate font-medium">{item.name}</p>
          <p className="text-muted-foreground truncate text-xs">
            par {item.authorName} · {STYLE_LABELS[item.style]}
          </p>
          <div className="flex items-center gap-2 text-xs">
            <span className="flex items-center gap-1 tabular-nums">
              <Star className="size-3.5" aria-hidden />
              {stats.average === null ? "Pas encore noté" : `${stats.average} (${stats.count})`}
            </span>
            {!PRO_PAUSED && !isFree(item.blocks) && (
              <Badge variant="outline" className="ml-auto px-1 py-0 text-[10px]">
                Pro
              </Badge>
            )}
          </div>
        </div>
      </Link>
    </li>
  );
}
