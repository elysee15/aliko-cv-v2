import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowRight, Trash2 } from "lucide-react";

import { Button } from "@aliko/ui/button";

const meta = {
  title: "Formulaire/Button",
  component: Button,
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "inline-radio",
      options: [
        "default",
        "outline",
        "ghost",
        "secondary",
        "destructive",
        "link",
      ],
    },
    size: { control: "inline-radio", options: ["sm", "default", "lg", "icon"] },
    loading: { control: "boolean" },
    disabled: { control: "boolean" },
  },
  args: {
    children: "Enregistrer",
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/**
 * Un seul bouton plein par vue (AGENTS.md, Design system) : les autres restent `outline`,
 * `ghost` ou `link`.
 */
export const Variants: Story = {
  name: "Variantes",
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      <Button {...args} variant="default" />
      <Button {...args} variant="outline">
        Outline
      </Button>
      <Button {...args} variant="ghost">
        Ghost
      </Button>
      <Button {...args} variant="secondary">
        Secondary
      </Button>
      <Button {...args} variant="destructive">
        Supprimer
      </Button>
      <Button {...args} variant="link">
        Link
      </Button>
    </div>
  ),
};

export const Sizes: Story = {
  name: "Tailles",
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      <Button {...args} size="sm">
        sm
      </Button>
      <Button {...args} size="default">
        default
      </Button>
      <Button {...args} size="lg">
        lg
      </Button>
      <Button {...args} size="icon" aria-label="Supprimer">
        <Trash2 />
      </Button>
    </div>
  ),
};

export const WithIcon: Story = {
  name: "Avec icône",
  args: {
    children: (
      <>
        Continuer
        <ArrowRight />
      </>
    ),
  },
};

/** `loading` remplace le contenu par le spinner et pose `aria-busy`. */
export const Loading: Story = {
  name: "En cours",
  args: { loading: true },
};

export const Disabled: Story = {
  name: "Désactivé",
  args: { disabled: true },
};

/** `asChild` passe le style à l'élément enfant — ici un vrai lien. */
export const AsChild: Story = {
  name: "En lien",
  args: { asChild: true, variant: "link" },
  render: (args) => (
    <Button {...args}>
      <a href="#candidatures">Voir les candidatures</a>
    </Button>
  ),
};
