import type { Meta, StoryObj } from "@storybook/react-vite";

import { Checkbox } from "@aliko/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldTitle,
} from "@aliko/ui/field";
import { Label } from "@aliko/ui/label";

const meta = {
  title: "Formulaire/Checkbox",
  component: Checkbox,
  tags: ["autodocs"],
  argTypes: {
    checked: { control: "boolean" },
    disabled: { control: "boolean" },
  },
  args: {
    id: "cgu",
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Checked: Story = {
  name: "Coché",
  args: { defaultChecked: true },
};

export const Indeterminate: Story = {
  name: "Indéterminé",
  args: { checked: "indeterminate" },
};

export const Disabled: Story = {
  name: "Désactivé",
  args: { disabled: true, defaultChecked: true },
};

export const Invalid: Story = {
  args: { "aria-invalid": true },
};

export const WithLabel: Story = {
  name: "Avec libellé",
  render: (args) => (
    <div className="flex items-center gap-2">
      <Checkbox {...args} />
      <Label htmlFor="cgu" className="font-normal">
        J'accepte les conditions générales
      </Label>
    </div>
  ),
};

/** Case + titre + explication : la forme longue, dans un `Field` horizontal. */
export const WithDescription: Story = {
  name: "Avec description",
  render: (args) => (
    <Field orientation="horizontal" className="max-w-sm">
      <Checkbox {...args} defaultChecked />
      <FieldContent>
        <FieldTitle>Recevoir les relances</FieldTitle>
        <FieldDescription>
          Un rappel par e-mail quand une candidature reste sans réponse plus de
          dix jours.
        </FieldDescription>
      </FieldContent>
    </Field>
  ),
};
