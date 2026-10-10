import type { Meta, StoryObj } from "@storybook/react-vite";
import { Mail } from "lucide-react";

import { Button } from "@aliko/ui/button";
import { Checkbox } from "@aliko/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldRow,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from "@aliko/ui/field";
import { Input, InputGroup, InputIcon } from "@aliko/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@aliko/ui/select";

const meta = {
  title: "Formulaire/Field",
  component: Field,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="mx-auto w-full max-w-md py-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Field>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Le trio de base : micro-libellé, champ, explication. */
export const Default: Story = {
  render: (args) => (
    <Field {...args}>
      <FieldLabel htmlFor="poste">Intitulé du poste</FieldLabel>
      <Input id="poste" placeholder="Développeur front-end" />
      <FieldDescription>
        Tel qu'il apparaît dans l'annonce, pour que la relance reste fidèle.
      </FieldDescription>
    </Field>
  ),
};

/** `data-invalid` sur le `Field` colore le libellé ; `FieldError` porte le message. */
export const Invalid: Story = {
  render: (args) => (
    <Field {...args} data-invalid="true">
      <FieldLabel htmlFor="email-invalide">Adresse e-mail</FieldLabel>
      <InputGroup>
        <InputIcon>
          <Mail />
        </InputIcon>
        <Input
          id="email-invalide"
          aria-invalid
          defaultValue="jean.dupont@"
          type="email"
        />
      </InputGroup>
      <FieldError>Cette adresse e-mail est incomplète.</FieldError>
    </Field>
  ),
};

/** `FieldError` accepte aussi une liste d'erreurs et la rend en puces. */
export const MultipleErrors: Story = {
  name: "Erreurs multiples",
  render: (args) => (
    <Field {...args} data-invalid="true">
      <FieldLabel htmlFor="motdepasse">Mot de passe</FieldLabel>
      <Input id="motdepasse" type="password" aria-invalid defaultValue="abc" />
      <FieldError
        errors={[
          { message: "Au moins 12 caractères." },
          { message: "Au moins un chiffre." },
        ]}
      />
    </Field>
  ),
};

export const Disabled: Story = {
  name: "Désactivé",
  render: (args) => (
    <Field {...args} data-disabled="true">
      <FieldLabel htmlFor="identifiant">Identifiant</FieldLabel>
      <Input id="identifiant" disabled defaultValue="jean.dupont" />
      <FieldDescription>L'identifiant ne peut plus changer.</FieldDescription>
    </Field>
  ),
};

export const Orientations: Story = {
  render: () => (
    <FieldGroup>
      <Field orientation="vertical">
        <FieldLabel htmlFor="o-vertical">Vertical</FieldLabel>
        <Input id="o-vertical" placeholder="Libellé au-dessus" />
      </Field>
      <Field orientation="horizontal">
        <Checkbox id="o-horizontal" defaultChecked />
        <FieldContent>
          <FieldTitle>Horizontal</FieldTitle>
          <FieldDescription>Contrôle d'abord, texte ensuite.</FieldDescription>
        </FieldContent>
      </Field>
      <Field orientation="responsive">
        <FieldLabel htmlFor="o-responsive">Responsive</FieldLabel>
        <Input id="o-responsive" placeholder="Empilé, puis en ligne" />
      </Field>
    </FieldGroup>
  ),
};

/** `FieldRow` met deux champs côte à côte dès que la place le permet. */
export const Row: Story = {
  name: "Deux colonnes",
  render: () => (
    <FieldRow>
      <Field>
        <FieldLabel htmlFor="prenom">Prénom</FieldLabel>
        <Input id="prenom" placeholder="Jean" />
      </Field>
      <Field>
        <FieldLabel htmlFor="nom">Nom</FieldLabel>
        <Input id="nom" placeholder="Dupont" />
      </Field>
    </FieldRow>
  ),
};

/** Case à cocher enveloppée par son `FieldLabel` : toute la carte est cliquable. */
export const SelectableCard: Story = {
  name: "Carte sélectionnable",
  render: () => (
    <FieldGroup data-slot="checkbox-group">
      {[
        {
          id: "carte-relance",
          title: "Relances automatiques",
          description: "Un rappel après dix jours sans réponse.",
          checked: true,
        },
        {
          id: "carte-resume",
          title: "Résumé hebdomadaire",
          description: "L'état de toutes les candidatures, le lundi matin.",
          checked: false,
        },
      ].map((option) => (
        <FieldLabel key={option.id} htmlFor={option.id}>
          <Field orientation="horizontal">
            <Checkbox id={option.id} defaultChecked={option.checked} />
            <FieldContent>
              <FieldTitle>{option.title}</FieldTitle>
              <FieldDescription>{option.description}</FieldDescription>
            </FieldContent>
          </Field>
        </FieldLabel>
      ))}
    </FieldGroup>
  ),
};

/** Formulaire complet : `FieldSet`, légende, séparateur et action unique. */
export const CompleteForm: Story = {
  name: "Formulaire complet",
  render: () => (
    <form
      className="flex flex-col gap-8"
      onSubmit={(event) => event.preventDefault()}
    >
      <FieldSet>
        <FieldLegend>Nouvelle candidature</FieldLegend>
        <FieldDescription>
          Les champs marqués d'une étoile sont nécessaires au suivi.
        </FieldDescription>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="entreprise">Entreprise *</FieldLabel>
            <Input id="entreprise" placeholder="Aliko" required />
          </Field>
          <FieldRow>
            <Field>
              <FieldLabel htmlFor="contrat">Contrat</FieldLabel>
              <Select>
                <SelectTrigger id="contrat" inputSize="sm">
                  <SelectValue placeholder="CDI" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cdi">CDI</SelectItem>
                  <SelectItem value="cdd">CDD</SelectItem>
                  <SelectItem value="stage">Stage</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="date">Date d'envoi</FieldLabel>
              <Input id="date" type="date" />
            </Field>
          </FieldRow>
          <Field data-invalid="true">
            <FieldLabel htmlFor="contact">Contact</FieldLabel>
            <InputGroup>
              <InputIcon>
                <Mail />
              </InputIcon>
              <Input
                id="contact"
                type="email"
                aria-invalid
                defaultValue="rh@"
              />
            </InputGroup>
            <FieldError>Cette adresse e-mail est incomplète.</FieldError>
          </Field>
        </FieldGroup>
      </FieldSet>

      <FieldSeparator>ou</FieldSeparator>

      <Field orientation="horizontal">
        <Checkbox id="brouillon" />
        <FieldContent>
          <FieldTitle>Garder en brouillon</FieldTitle>
          <FieldDescription>
            La candidature n'apparaîtra pas dans le suivi tant qu'elle n'est pas
            envoyée.
          </FieldDescription>
        </FieldContent>
      </Field>

      <div className="flex items-center justify-end gap-2">
        <Button type="button" variant="ghost">
          Annuler
        </Button>
        <Button type="submit">Enregistrer</Button>
      </div>
    </form>
  ),
};
