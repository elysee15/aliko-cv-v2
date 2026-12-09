import type { Preview } from "@storybook/react-vite";
import { withThemeByClassName } from "@storybook/addon-themes";

import "./preview.css";

const preview: Preview = {
  parameters: {
    layout: "centered",
    // Le fond vient du thème (`--background`), jamais de l'addon backgrounds.
    backgrounds: { disable: true },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: { test: "todo" },
    options: {
      storySort: {
        order: [
          "Formulaire",
          ["Field", "Input", "Label", "Checkbox", "Select", "Button"],
        ],
      },
    },
  },
  decorators: [
    withThemeByClassName({
      themes: { light: "light", dark: "dark" },
      defaultTheme: "light",
    }),
    (Story) => (
      <div className="bg-background text-foreground font-sans antialiased">
        <Story />
      </div>
    ),
  ],
};

export default preview;
