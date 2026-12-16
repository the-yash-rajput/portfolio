/**
 * Which themes exist, which one ships, and how light/dark pairs up.
 * The tokens themselves live in themes.css.
 */
export const DEFAULT_THEME = "desk";

const FONTS = "https://fonts.googleapis.com/css2?";

export const themes = {
  desk: {
    label: "Desk",
    pair: "desk-night",
    fonts: `${FONTS}family=Archivo+Black&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap`
  },
  "desk-night": {
    label: "Desk night",
    pair: "desk",
    fonts: `${FONTS}family=Archivo+Black&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap`
  },
  ink: {
    label: "Ink",
    pair: "desk",
    fonts: `${FONTS}family=Archivo+Black&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap`
  },
  night: {
    label: "Night",
    pair: "desk",
    fonts: `${FONTS}family=Inter+Tight:wght@300;400;500;600;700&family=JetBrains+Mono:wght@500&display=swap`
  }
};
