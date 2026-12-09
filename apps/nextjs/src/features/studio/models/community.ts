import type { JobKey, Report, StyleKey } from "@aliko/validators/studio";

import type { GallerySort, GalleryTab } from "../utils/gallery";

export const JOB_LABELS: Record<JobKey, string> = {
  tech: "Tech",
  design: "Design",
  marketing: "Marketing",
  finance: "Finance",
  sante: "Santé",
  education: "Éducation",
  commerce: "Commerce",
  autre: "Tous métiers",
};

export const STYLE_LABELS: Record<StyleKey, string> = {
  sobre: "Sobre",
  moderne: "Moderne",
  creatif: "Créatif",
  compact: "Compact",
};

export const REPORT_LABELS: Record<Report["reason"], string> = {
  "personal-data": "Contient des données personnelles",
  inappropriate: "Contenu inapproprié",
  copy: "Copie d’un autre modèle",
  broken: "Modèle cassé ou illisible",
};

export const TAB_LABELS: Record<GalleryTab | "mine", string> = {
  all: "Tous",
  aliko: "Par Aliko",
  community: "Communauté",
  mine: "Mes modèles",
};

export const SORT_LABELS: Record<GallerySort, string> = {
  popular: "Populaires",
  recent: "Récents",
  rating: "Mieux notés",
};

export const ALIKO_AUTHOR = { id: "aliko", name: "Aliko" };
