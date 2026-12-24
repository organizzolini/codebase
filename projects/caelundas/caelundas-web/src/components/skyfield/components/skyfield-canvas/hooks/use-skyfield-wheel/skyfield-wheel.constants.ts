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
