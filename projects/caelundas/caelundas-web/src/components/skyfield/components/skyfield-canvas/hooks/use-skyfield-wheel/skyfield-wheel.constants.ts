// 🔐 Private Constants

// 🔑 Public Constants

/** The context labels are measured in, made once. */
export const MEASURE: { context?: CanvasRenderingContext2D | null } = {};

/** Canonical Caelundas emoji symbols for the tropical zodiac signs. */
export const SKYFIELD_SIGN_EMOJIS: Readonly<Record<string, string>> = {
  aquarius: "♒\uFE0F",
  aries: "♈\uFE0F",
  cancer: "♋\uFE0F",
  capricorn: "♑\uFE0F",
  gemini: "♊\uFE0F",
  leo: "♌\uFE0F",
  libra: "♎\uFE0F",
  pisces: "♓\uFE0F",
  sagittarius: "♐\uFE0F",
  scorpio: "♏\uFE0F",
  taurus: "♉\uFE0F",
  virgo: "♍\uFE0F",
};

/** Each decan's and half's emoji, and its artwork in glyph mode. */
export const SKYFIELD_PORTION_SYMBOLS: Readonly<
  Record<string, Readonly<{ emoji: string; file: string }>>
> = {
  first_decan: { emoji: "1\uFE0F\u20E3", file: "first-decan-icon.svg" },
  first_half: { emoji: "→⛰", file: "first-half-icon.svg" },
  second_decan: { emoji: "2\uFE0F\u20E3", file: "second-decan-icon.svg" },
  second_half: { emoji: "⛰→", file: "second-half-icon.svg" },
  third_decan: { emoji: "3\uFE0F\u20E3", file: "third-decan-icon.svg" },
};

/** Font stack for upright astronomical symbols. */
export const SKYFIELD_SYMBOL_FONT =
  "'Apple Symbols','Symbol',system-ui,sans-serif";

/** Canonical Caelundas emoji symbols for the Wheel of the Year. */
export const SKYFIELD_WHEEL_EMOJIS: Readonly<Record<string, string>> = {
  autumn: "🍂",
  beltane: "🌼",
  imbolc: "🐑",
  lammas: "🌾",
  samhain: "🎃",
  spring: "🌸",
  summer: "🌞",
  winter: "☃\uFE0F",
};
