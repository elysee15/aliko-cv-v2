import type { Meta, StoryObj } from "@storybook/react-vite";

import { Input } from "@aliko/ui/input";
import { Label } from "@aliko/ui/label";

const meta = {
  title: "Formulaire/Label",
  component: Label,
  tags: ["autodocs"],
  args: {
    children: "Adresse e-mail",
    htmlFor: "email",
  },
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** `htmlFor` relie le libellé au champ : cliquer le libellé donne le focus. */
export const BoundToInput: Story = {
  name: "Lié à un champ",
  render: (args) => (
    <div className="flex w-80 flex-col gap-2">
      <Label {...args} />
      <Input id="email" type="email" placeholder="jean.dupont@exemple.fr" />
    </div>
  ),
};

/** Le libellé suit l'état désactivé de son champ via `group-data-[disabled=true]`. */
export const Disabled: Story = {
  name: "Désactivé",
  render: (args) => (
    <div className="flex w-80 flex-col gap-2" data-disabled="true">
      <Label {...args} />
      <Input id="email" type="email" disabled defaultValue="jean@exemple.fr" />
    </div>
  ),
};
