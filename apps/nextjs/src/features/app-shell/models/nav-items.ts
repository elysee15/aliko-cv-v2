import type { LucideIcon } from "lucide-react";
import {
  FileText,
  Home,
  LayoutTemplate,
  Mail,
  Send,
  Settings,
  Share2,
  UserCheck,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Nombre d'actions à faire, affiché en pastille verte. */
  badge?: number;
}

export interface NavGroup {
  /** Micro-label mono en capitales. Absent pour le premier groupe. */
  label?: string;
  items: NavItem[];
}

export const navGroups: NavGroup[] = [
  {
    items: [{ href: "/accueil", label: "Accueil", icon: Home }],
  },
  {
    label: "Candidatures",
    items: [
      { href: "/candidatures", label: "Candidatures", icon: Send, badge: 3 },
      { href: "/relecture", label: "Relecture pro", icon: UserCheck },
    ],
  },
  {
    label: "Documents",
    items: [
      { href: "/mes-cv", label: "Mes CV", icon: FileText },
      { href: "/lettres", label: "Lettres", icon: Mail },
      { href: "/modeles", label: "Modèles", icon: LayoutTemplate },
    ],
  },
  {
    label: "Profil",
    items: [
      { href: "/ma-vitrine", label: "Ma vitrine", icon: Share2 },
      { href: "/parametres", label: "Paramètres", icon: Settings },
    ],
  },
];

/** Les 4 entrées de la barre basse mobile. */
export const mobileNav: NavItem[] = [
  { href: "/accueil", label: "Accueil", icon: Home },
  { href: "/candidatures", label: "Candidatures", icon: Send, badge: 3 },
  { href: "/mes-cv", label: "CV", icon: FileText },
  { href: "/parametres", label: "Plus", icon: Settings },
];

export const navTitles: Record<string, string> = {
  "/accueil": "Accueil",
  "/candidatures": "Candidatures",
  "/mes-cv": "Mes CV",
  "/lettres": "Lettres",
  "/modeles": "Modèles",
  "/ma-vitrine": "Ma vitrine",
  "/relecture": "Relecture pro",
  "/parametres": "Paramètres",
};
