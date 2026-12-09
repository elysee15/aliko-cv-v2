import type { Resume } from "@aliko/validators/studio";
import { ResumeSchema } from "@aliko/validators/studio";

/** Jeux d'aperçu fictifs : aucune personne réelle. */
export const SAMPLE_RESUME: Resume = ResumeSchema.parse({
  id: "sample",
  basics: {
    fullName: "Awa Koné",
    title: "Cheffe de projet digital",
    email: "awa.kone@exemple.fr",
    phone: "+225 07 00 00 00 00",
    location: "Abidjan",
    website: "awakone.exemple.fr",
    summary:
      "Six ans à piloter des projets web et mobiles, de la discovery au lancement. J’aime les équipes resserrées et les livraisons fréquentes.",
  },
  experiences: [
    {
      role: "Cheffe de projet digital",
      company: "Société Exemple",
      location: "Abidjan",
      startDate: "2022",
      description:
        "Pilotage de trois applications mobiles, équipe de huit personnes.",
    },
    {
      role: "Product owner",
      company: "Studio Fictif",
      location: "Dakar",
      startDate: "2019",
      endDate: "2022",
      description: "Refonte du parcours d’inscription : +18 % de conversion.",
    },
  ],
  education: [
    {
      degree: "Master management de projet",
      school: "École Exemple",
      startDate: "2017",
      endDate: "2019",
    },
  ],
  skills: [
    { name: "Scrum", level: "Avancé" },
    { name: "Figma", level: "Intermédiaire" },
    { name: "SQL", level: "Intermédiaire" },
  ],
  languages: [
    { name: "Français", level: "Langue maternelle" },
    { name: "Anglais", level: "C1" },
  ],
});

const LOREM =
  "Coordination d’équipes pluridisciplinaires, suivi budgétaire, rédaction des spécifications, animation des rituels, mesure d’impact et présentation des résultats à la direction. ";

/** Contenu long : met le modèle à l'épreuve du débordement. */
export const LONG_RESUME: Resume = ResumeSchema.parse({
  ...SAMPLE_RESUME,
  id: "long",
  basics: { ...SAMPLE_RESUME.basics, summary: LOREM.repeat(4) },
  experiences: Array.from({ length: 9 }, (_, i) => ({
    role: `Poste numéro ${i + 1} avec un intitulé particulièrement long`,
    company: `Entreprise ${i + 1}`,
    location: "Abidjan",
    startDate: String(2024 - i * 2),
    endDate: String(2025 - i * 2),
    description: LOREM.repeat(2),
  })),
  skills: Array.from({ length: 24 }, (_, i) => ({
    name: `Compétence ${i + 1}`,
    level: "",
  })),
});

export const EMPTY_RESUME: Resume = ResumeSchema.parse({
  id: "main",
  basics: {},
});

export const PREVIEW_SETS = {
  sample: "Données d’exemple",
  mine: "Mon CV principal",
  long: "Contenu long",
} as const;
export type PreviewSet = keyof typeof PREVIEW_SETS;
export const isPreviewSet = (v: unknown): v is PreviewSet =>
  typeof v === "string" && v in PREVIEW_SETS;
