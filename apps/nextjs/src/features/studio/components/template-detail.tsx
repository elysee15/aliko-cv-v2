"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bookmark, BookmarkCheck, Flag, Star } from "lucide-react";

import type { Report } from "@aliko/validators/studio";
import { REPORT_REASONS } from "@aliko/validators/studio";
import { cn } from "@aliko/ui";
import { Badge } from "@aliko/ui/badge";
import { Button } from "@aliko/ui/button";
import { Input } from "@aliko/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@aliko/ui/select";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@aliko/ui/sheet";
import { Skeleton } from "@aliko/ui/skeleton";

import type { GalleryItem } from "../utils/gallery";
import { useGalleryItem } from "../hooks/use-gallery-item";
import { JOB_LABELS, REPORT_LABELS, STYLE_LABELS } from "../models/community";
import { renderTemplate } from "../utils/render";

type ItemState = ReturnType<typeof useGalleryItem>;

/** Fiche d'un modèle : aperçu avec mes données, avis, Utiliser, Enregistrer, Signaler. */
export function TemplateDetail({ templateId }: { templateId: string }) {
  const g = useGalleryItem(templateId);

  if (g.loading) return <Skeleton className="h-[70vh] w-full" />;
  if (!g.item)
    return (
      <div className="rounded-lg border p-6">
        <p className="font-medium">Modèle introuvable</p>
        <p className="text-muted-foreground mt-1 text-sm">
          Ce modèle n’existe pas ou a été retiré de la galerie.
        </p>
        <Button variant="outline" size="sm" className="mt-4" asChild>
          <Link href="/modeles">Retour aux modèles</Link>
        </Button>
      </div>
    );

  return (
    <>
      <Button variant="ghost" size="sm" asChild>
        <Link href="/modeles">
          <ArrowLeft />
          Modèles
        </Link>
      </Button>
      <div className="mt-4 flex flex-col gap-8 lg:flex-row">
        <div className="min-w-0 flex-1 overflow-x-auto">
          <p className="text-muted-foreground mb-2 text-xs">
            {g.previewIsMine
              ? "Aperçu avec ton CV principal"
              : "Aperçu avec des données d’exemple : importe ton CV dans le Studio pour le voir ici."}
          </p>
          <div className="w-fit border border-(--document-border) [zoom:0.6] md:[zoom:0.75]">
            {renderTemplate(g.item, g.preview, {
              mode: "print",
            })}
          </div>
        </div>
        <aside className="w-full space-y-6 lg:w-80">
          <Summary g={g} item={g.item} />
          <Actions g={g} item={g.item} />
          <Reviews g={g} />
        </aside>
      </div>
    </>
  );
}

function Summary({ g, item }: { g: ItemState; item: GalleryItem }) {
  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-semibold">{item.name}</h1>
      <p className="text-sm">
        par{" "}
        <Link href={`/auteurs/${item.authorId}`} className="font-medium underline">
          {item.authorName}
        </Link>
      </p>
      <div className="flex flex-wrap gap-1.5">
        <Badge variant="outline">{JOB_LABELS[item.job]}</Badge>
        <Badge variant="outline">{STYLE_LABELS[item.style]}</Badge>
      </div>
      <dl className="grid grid-cols-2 gap-y-1 text-sm">
        <dt className="text-muted-foreground">Note</dt>
        <dd className="tabular-nums">
          {g.stats.average === null
            ? "Pas encore noté"
            : `${g.stats.average}/5 (${g.stats.count} avis)`}
        </dd>
        <dt className="text-muted-foreground">Lisibilité robots</dt>
        <dd className="tabular-nums">
          {g.readability?.score}/100
          {g.compatible && " · compatible"}
        </dd>
        <dt className="text-muted-foreground">Accent</dt>
        <dd className="flex items-center gap-1.5">
          <span
            aria-hidden
            className="size-3.5 rounded-sm border"
            style={{ background: item.globals.accent }}
          />
          <span className="font-mono text-xs uppercase">{item.globals.accent}</span>
        </dd>
        <dt className="text-muted-foreground">Utilisations</dt>
        <dd className="tabular-nums">{item.uses}</dd>
      </dl>
    </div>
  );
}

function Actions({ g, item }: { g: ItemState; item: GalleryItem }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={() => void g.use()}>
        {g.applied ? "Appliqué à mon CV" : "Utiliser"}
      </Button>
      <Button variant="outline" onClick={() => void g.toggleBookmark()}>
        {g.bookmarked ? <BookmarkCheck /> : <Bookmark />}
        {g.bookmarked ? "Enregistré" : "Enregistrer"}
      </Button>
      {item.source === "aliko" && (
        <Button
          variant="outline"
          disabled={!g.canDuplicate}
          onClick={g.duplicate}
        >
          Dupliquer dans le Studio
        </Button>
      )}
      {item.source === "community" && !g.isMine && <ReportButton onReport={g.report} />}
    </div>
  );
}

function ReportButton(props: { onReport: (r: Report["reason"]) => Promise<void> }) {
  const [reason, setReason] = useState<Report["reason"]>("inappropriate");
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost">
          <Flag />
          Signaler
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Signaler ce modèle</SheetTitle>
          <SheetDescription>
            Le modèle disparaît de ta galerie. Dis-nous ce qui ne va pas.
          </SheetDescription>
        </SheetHeader>
        <div className="px-4">
          <Select value={reason} onValueChange={(v) => setReason(v as Report["reason"])}>
            <SelectTrigger className="w-full" aria-label="Motif">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {REPORT_REASONS.map((r) => (
                <SelectItem key={r} value={r}>
                  {REPORT_LABELS[r]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <SheetFooter>
          <SheetClose asChild>
            <Button onClick={() => void props.onReport(reason)}>Signaler</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

function Reviews({ g }: { g: ItemState }) {
  return (
    <section aria-labelledby="reviews-title" className="space-y-3">
      <h2 id="reviews-title" className="text-sm font-semibold">
        Avis
      </h2>
      {g.canRate && (
        <ReviewForm
          key={g.myReview?.createdAt ?? "new"}
          initial={g.myReview}
          onSubmit={g.rate}
        />
      )}
      {g.reviews.length === 0 ? (
        <p className="text-muted-foreground text-sm">Aucun avis pour l’instant.</p>
      ) : (
        <ul className="space-y-3">
          {g.reviews.map((r) => (
            <li key={r.id} className="text-sm">
              <p className="font-medium">
                {r.authorName}{" "}
                <span className="text-muted-foreground tabular-nums">· {r.rating}/5</span>
              </p>
              {r.comment && <p className="text-muted-foreground">{r.comment}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ReviewForm(props: {
  initial: { rating: number; comment: string } | undefined;
  onSubmit: (rating: number, comment: string) => Promise<void>;
}) {
  const [rating, setRating] = useState(props.initial?.rating ?? 0);
  const [comment, setComment] = useState(props.initial?.comment ?? "");
  return (
    <form
      className="space-y-2 rounded-lg border p-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (rating > 0) void props.onSubmit(rating, comment);
      }}
    >
      <div role="radiogroup" aria-label="Ta note" className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={rating === n}
            aria-label={`${n} sur 5`}
            onClick={() => setRating(n)}
            className="p-0.5"
          >
            <Star
              className={cn("size-5", n <= rating && "fill-foreground")}
              aria-hidden
            />
          </button>
        ))}
      </div>
      <Input
        inputSize="sm"
        aria-label="Commentaire (facultatif)"
        placeholder="Commentaire (facultatif)"
        maxLength={280}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      <Button type="submit" variant="outline" size="sm" disabled={rating === 0}>
        {props.initial ? "Mettre à jour mon avis" : "Publier mon avis"}
      </Button>
    </form>
  );
}
