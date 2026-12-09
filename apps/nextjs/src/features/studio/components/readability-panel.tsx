"use client";

import { ScanText } from "lucide-react";

import { Button } from "@aliko/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@aliko/ui/sheet";

import type { ReadabilityReport } from "../utils/readability";

export function ReadabilityPanel({ report }: { report: ReadabilityReport }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm">
          <ScanText />
          Lisibilité
          <span className="tabular-nums">{report.score}/100</span>
        </Button>
      </SheetTrigger>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Lisibilité pour les robots</SheetTitle>
          <SheetDescription>
            Le score ne dépend que du modèle : le même modèle obtient toujours
            le même score.
          </SheetDescription>
        </SheetHeader>
        <div className="px-4 pb-4">
          <p className="text-4xl font-bold tabular-nums">
            {report.score}
            <span className="text-muted-foreground text-base font-medium">
              /100
            </span>
          </p>
          {report.issues.length === 0 ? (
            <p className="text-muted-foreground mt-4 text-sm">
              Rien à signaler : les robots liront ce modèle sans difficulté.
            </p>
          ) : (
            <ul className="mt-4 divide-y border-y">
              {report.issues.map((issue) => (
                <li key={issue.id} className="py-3">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-sm font-medium">{issue.title}</p>
                    <span className="text-muted-foreground text-xs tabular-nums">
                      −{issue.points}
                    </span>
                  </div>
                  <p className="text-muted-foreground mt-1 text-xs">
                    {issue.detail}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
