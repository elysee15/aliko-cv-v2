"use client";

import { useState } from "react";
import { Users } from "lucide-react";

import type { JobKey, StyleKey, Template } from "@aliko/validators/studio";
import { JOBS, STYLES } from "@aliko/validators/studio";
import { Button } from "@aliko/ui/button";
import { Label } from "@aliko/ui/label";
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

import { useCommunityPublish } from "../hooks/use-community-publish";
import { JOB_LABELS, STYLE_LABELS } from "../models/community";

/** « Publier pour la communauté » : métier et style, puis publication immédiate (sans modération). */
export function CommunityPublish(props: {
  templateId: string;
  doc: Pick<Template, "name" | "blocks" | "globals">;
}) {
  const community = useCommunityPublish(props.templateId);
  const { entry } = community;

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm">
          <Users />
          {entry ? "Communauté" : "Publier pour la communauté"}
        </Button>
      </SheetTrigger>
      <SheetContent>
        {/* Monté à l'ouverture : le formulaire part de la publication en cours. */}
        <PublishForm {...community} doc={props.doc} />
      </SheetContent>
    </Sheet>
  );
}

function PublishForm({
  entry,
  publish,
  unpublish,
  doc,
}: ReturnType<typeof useCommunityPublish> & {
  doc: Pick<Template, "name" | "blocks" | "globals">;
}) {
  const [job, setJob] = useState<JobKey>(entry?.job ?? "autre");
  const [style, setStyle] = useState<StyleKey>(entry?.style ?? "sobre");
  return (
    <>
        <SheetHeader>
          <SheetTitle>Publier pour la communauté</SheetTitle>
          <SheetDescription>
            Ton modèle apparaît dans la galerie sous ton nom, tel qu’il est
            maintenant. Republier remplace la version publiée ; ton modèle
            personnel ne change pas.
          </SheetDescription>
        </SheetHeader>
        <div className="space-y-4 px-4">
          <Field label="Métier" id="publish-job">
            <Select value={job} onValueChange={(v) => setJob(v as JobKey)}>
              <SelectTrigger id="publish-job" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {JOBS.map((j) => (
                  <SelectItem key={j} value={j}>
                    {JOB_LABELS[j]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Style" id="publish-style">
            <Select value={style} onValueChange={(v) => setStyle(v as StyleKey)}>
              <SelectTrigger id="publish-style" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STYLES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {STYLE_LABELS[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>
        <SheetFooter>
          <SheetClose asChild>
            <Button onClick={() => void publish(doc, { job, style })}>
              {entry ? "Republier" : "Publier"}
            </Button>
          </SheetClose>
          {entry && (
            <SheetClose asChild>
              <Button variant="outline" onClick={() => void unpublish()}>
                Retirer de la communauté
              </Button>
            </SheetClose>
          )}
        </SheetFooter>
    </>
  );
}

function Field(props: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={props.id}>{props.label}</Label>
      {props.children}
    </div>
  );
}
