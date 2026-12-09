/**
 * Les jetons de `tooling/tailwind/theme.css` convertis en hexadécimal : aucun
 * client de messagerie ne sait lire `oklch()`, et beaucoup ignorent aussi les
 * variables CSS. Les valeurs sont donc figées ici, une seule fois, et
 * re-dérivées du thème si celui-ci bouge.
 */
export const color = {
  ink: "#0a0a0a",
  paper: "#ffffff",
  chrome: "#fafafa",
  graphite: "#737373",
  hairline: "#e5e5e5",
  green: "#15803d",
  greenTint: "#f0fdf4",
  onGreen: "#ffffff",
} as const;

export const fontStack =
  "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";

export const monoStack =
  "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
