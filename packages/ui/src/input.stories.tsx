import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Eye, EyeOff, Search, X } from "lucide-react";

import { Input, InputAction, InputGroup, InputIcon } from "@aliko/ui/input";

const meta = {
  title: "Formulaire/Input",
  component: Input,
  tags: ["autodocs"],
  argTypes: {
    inputSize: {
      control: "inline-radio",
      options: ["sm", "default", "lg"],
    },
    type: {
      control: "select",
      options: ["text", "email", "password", "search", "number", "file"],
    },
    disabled: { control: "boolean" },
  },
  args: {
    placeholder: "jean.dupont@exemple.fr",
    type: "email",
  },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      <Input {...args} inputSize="sm" placeholder="sm — 36px" />
      <Input {...args} inputSize="default" placeholder="default — 38px" />
      <Input {...args} inputSize="lg" placeholder="lg — 48px" />
    </div>
  ),
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: "jean.dupont@exemple.fr" },
};

export const Invalid: Story = {
  args: {
    "aria-invalid": true,
    defaultValue: "pas-une-adresse",
  },
};

/** `InputIcon` est un repère muet : il nomme le champ, il ne se clique pas. */
export const WithLeadingIcon: Story = {
  name: "Avec icône de tête",
  render: (args) => (
    <InputGroup>
      <InputIcon>
        <Search />
      </InputIcon>
      <Input {...args} type="search" placeholder="Rechercher une candidature" />
    </InputGroup>
  ),
};

/** `InputAction` loge la fin de champ cliquable — ici, révéler le mot de passe. */
function PasswordInput(args: React.ComponentProps<typeof Input>) {
  const [visible, setVisible] = useState(false);

  return (
    <InputGroup>
      <Input
        {...args}
        type={visible ? "text" : "password"}
        placeholder="Mot de passe"
        defaultValue="correct-horse-battery"
      />
      <InputAction>
        <button
          type="button"
          onClick={() => setVisible((previous) => !previous)}
          aria-label={
            visible ? "Masquer le mot de passe" : "Afficher le mot de passe"
          }
        >
          {visible ? <EyeOff /> : <Eye />}
        </button>
      </InputAction>
    </InputGroup>
  );
}

export const WithTrailingAction: Story = {
  name: "Avec action de queue",
  render: (args) => <PasswordInput {...args} />,
};

export const WithBothOrnaments: Story = {
  name: "Icône et action",
  render: (args) => (
    <InputGroup>
      <InputIcon>
        <Search />
      </InputIcon>
      <Input {...args} type="search" defaultValue="développeur" />
      <InputAction>
        <button type="button" aria-label="Vider la recherche">
          <X />
        </button>
      </InputAction>
    </InputGroup>
  ),
};
