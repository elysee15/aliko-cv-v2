import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@aliko/ui/select";

const meta = {
  title: "Formulaire/Select",
  component: Select,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

const statuses = [
  { value: "draft", label: "Brouillon" },
  { value: "sent", label: "Envoyée" },
  { value: "interview", label: "Entretien" },
  { value: "offer", label: "Offre" },
  { value: "rejected", label: "Refusée" },
];

export const Default: Story = {
  render: (args) => (
    <Select {...args}>
      <SelectTrigger>
        <SelectValue placeholder="Statut de la candidature" />
      </SelectTrigger>
      <SelectContent>
        {statuses.map((status) => (
          <SelectItem key={status.value} value={status.value}>
            {status.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  ),
};

export const Sizes: Story = {
  name: "Tailles",
  render: (args) => (
    <div className="flex flex-col gap-4">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Select key={size} {...args}>
          <SelectTrigger inputSize={size}>
            <SelectValue placeholder={size} />
          </SelectTrigger>
          <SelectContent>
            {statuses.map((status) => (
              <SelectItem key={status.value} value={status.value}>
                {status.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ))}
    </div>
  ),
};

export const WithValue: Story = {
  name: "Avec valeur",
  render: (args) => (
    <Select {...args} defaultValue="interview">
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {statuses.map((status) => (
          <SelectItem key={status.value} value={status.value}>
            {status.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  ),
};

export const Disabled: Story = {
  name: "Désactivé",
  render: (args) => (
    <Select {...args} disabled defaultValue="draft">
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {statuses.map((status) => (
          <SelectItem key={status.value} value={status.value}>
            {status.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  ),
};

export const Invalid: Story = {
  render: (args) => (
    <Select {...args}>
      <SelectTrigger aria-invalid>
        <SelectValue placeholder="Statut de la candidature" />
      </SelectTrigger>
      <SelectContent>
        {statuses.map((status) => (
          <SelectItem key={status.value} value={status.value}>
            {status.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  ),
};

/** Groupes, libellés de groupe et séparateur : une liste longue reste lisible. */
export const Grouped: Story = {
  name: "Groupé",
  render: (args) => (
    <Select {...args}>
      <SelectTrigger>
        <SelectValue placeholder="Type de contrat" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Durée indéterminée</SelectLabel>
          <SelectItem value="cdi">CDI</SelectItem>
          <SelectItem value="freelance">Freelance</SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>Durée déterminée</SelectLabel>
          <SelectItem value="cdd">CDD</SelectItem>
          <SelectItem value="stage">Stage</SelectItem>
          <SelectItem value="alternance">Alternance</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  ),
};
