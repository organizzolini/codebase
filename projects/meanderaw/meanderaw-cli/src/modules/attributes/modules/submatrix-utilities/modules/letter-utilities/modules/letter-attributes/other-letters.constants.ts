import type { LetterFacts } from "../../letter.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The Greek letters. */
export const GREEK_LETTERS = [
  {
    glyph: "Δ (Greek delta)",
    prefix: "delta",
    shape:
      "a closed triangle: a two-point peak with a two-step staircase descending from each side to a five-unit base, its diagonals drawn as orthogonal zig-zags",
    template: ["..65..", ".69a5.", "69..a5", "a33339"],
  },
  {
    glyph: "Κ (Greek kappa)",
    prefix: "kappa",
    shape:
      "a four-unit stem with a unit branch from its middle forking into a one-step staircase rising east and another falling east, its diagonals drawn as orthogonal zig-zags",
    template: ["4.4", "c69", "ed.", "ca5", "8.8"],
  },
  {
    glyph: "Λ (Greek lambda)",
    prefix: "lambda",
    shape:
      "a two-point peak with a one-step staircase descending from each side to a unit foot, its diagonals drawn as orthogonal zig-zags",
    template: [".65.", "69a5", "8..8"],
  },
  {
    glyph: "Ω (Greek omega)",
    prefix: "omega",
    shape:
      "a unit-wide arch on two-unit legs, each leg turning outward into a unit foot",
    template: [".65.", ".cc.", "29a1"],
  },
  {
    aliases: { Southeast: "the hanzi 中 (zhong)" },
    glyph: "Φ (Greek phi)",
    prefix: "phi",
    shape:
      "a two-unit-wide, unit-tall box threaded through its middle by a vertical stroke that runs a unit past its top and bottom",
    template: [".4.", "6f5", "af9", ".8."],
  },
  {
    glyph: "Ψ (Greek psi)",
    prefix: "psi",
    shape:
      "a two-unit bar with a unit prong rising from each end and from its middle, the middle prong running on a unit below the bar as a stem",
    template: ["444", "af9", ".8."],
  },
  {
    aliases: {
      Southeast: "the Latin P and the isolated Arabic م (meem)",
      SoutheastHalf: "the Latin d",
    },
    glyph: "Ρ (Greek rho)",
    prefix: "rho",
    shape:
      "a closed unit square whose west side runs on a unit below it as a stem",
    template: ["65", "e9", "8."],
  },
  {
    glyph: "Σ (Greek sigma)",
    prefix: "sigma",
    shape:
      "a two-unit bar above and below, joined by a one-step staircase from each bar's west end out to an east vertex between them, its diagonals drawn as orthogonal zig-zags",
    template: ["631", "a5.", "69.", "a31"],
  },
] as const satisfies readonly LetterFacts[];

/** The Hangul letters. */
export const HANGUL_LETTERS = [
  {
    aliases: { SoutheastHalf: "the katakana ヒ (hi)" },
    glyph: "ㅋ (hangul kieuk)",
    prefix: "kieuk",
    shape:
      "two unit strokes reaching west from a two-unit stem, one from its top and one from its middle",
    template: ["25", "2d", ".8"],
  },
  {
    aliases: { SoutheastQuarter: "the hangul ㅒ (yae)" },
    glyph: "ㅍ (hangul pieup)",
    prefix: "pieup",
    shape:
      "a unit square whose top and bottom strokes run a unit past both sides",
    template: ["2771", "2bb1"],
  },
  {
    glyph: "ㅑ (hangul ya)",
    prefix: "ya",
    shape:
      "two unit strokes reaching east from the middle two points of a three-unit stem",
    template: ["4.", "e1", "e1", "8."],
  },
  {
    glyph: "ㅕ (hangul yeo)",
    prefix: "yeo",
    shape:
      "two unit strokes reaching west from the middle two points of a three-unit stem",
    template: [".4", "2d", "2d", ".8"],
  },
  {
    glyph: "ㅛ (hangul yo)",
    prefix: "yo",
    shape:
      "two unit strokes rising from the middle two points of a three-unit base",
    template: [".44.", "2bb1"],
  },
  {
    glyph: "ㅠ (hangul yu)",
    prefix: "yu",
    shape:
      "two unit strokes dropping from the middle two points of a three-unit bar",
    template: ["2771", ".88."],
  },
] as const satisfies readonly LetterFacts[];

/** The Hanzi letters. */
export const HANZI_LETTERS = [
  {
    glyph: "凹 (hanzi ao)",
    prefix: "ao",
    shape:
      "the outline of a three-unit bar with a unit notch cut into the middle of its top",
    template: ["6565", "ca9c", "a339"],
  },
  {
    glyph: "干 (hanzi gan)",
    prefix: "gan",
    shape:
      "two two-unit bars threaded on a vertical stroke that starts at the upper bar and runs a unit below the lower",
    template: ["271", "2f1", ".8."],
  },
  {
    glyph: "甲 (hanzi jia)",
    prefix: "jia",
    shape:
      "a two-by-two grid of unit squares whose middle vertical stroke runs a unit below its bottom",
    template: ["675", "efd", "af9", ".8."],
  },
  {
    glyph: "井 (hanzi jing)",
    prefix: "jing",
    shape: "a unit square whose four sides each run a unit past both ends",
    template: [".44.", "2ff1", "2ff1", ".88."],
  },
  {
    glyph: "目 (hanzi mu)",
    prefix: "mu",
    shape:
      "three unit squares stacked north to south, each sharing an edge with the next",
    template: ["65", "ed", "ed", "a9"],
  },
  {
    glyph: "上 (hanzi shang)",
    prefix: "shang",
    shape:
      "a two-unit base with a two-unit stem rising from its middle and a unit stroke reaching east from the stem's middle",
    template: [".4.", ".e1", "2b1"],
  },
  {
    glyph: "申 (hanzi shen)",
    prefix: "shen",
    shape:
      "a two-by-two grid of unit squares whose middle vertical stroke runs a unit past its top and bottom",
    template: [".4.", "6f5", "efd", "af9", ".8."],
  },
  {
    glyph: "田 (hanzi tian)",
    prefix: "tian",
    shape: "a two-by-two grid of unit squares",
    template: ["675", "efd", "ab9"],
  },
  {
    glyph: "凸 (hanzi tu)",
    prefix: "tu",
    shape:
      "the outline of a unit square standing on the middle of a three-unit bar",
    template: [".65.", "69a5", "a339"],
  },
  {
    aliases: { Southeast: "the hanzi 士 (shi)" },
    glyph: "土 (hanzi tu, soil or earth)",
    prefix: "tuSoil",
    shape:
      "two two-unit bars threaded on a vertical stroke that runs a unit above the upper bar and stops at the lower",
    template: [".4.", "2f1", "2b1"],
  },
  {
    glyph: "王 (hanzi wang)",
    prefix: "wang",
    shape: "three two-unit bars threaded on one vertical stroke",
    template: ["271", "2f1", "2b1"],
  },
  {
    glyph: "由 (hanzi you)",
    prefix: "you",
    shape:
      "a two-by-two grid of unit squares whose middle vertical stroke runs a unit above its top",
    template: [".4.", "6f5", "efd", "ab9"],
  },
] as const satisfies readonly LetterFacts[];

/** The Hebrew letters. */
export const HEBREW_LETTERS = [
  {
    glyph: "ד (Hebrew dalet)",
    prefix: "dalet",
    shape:
      "a three-unit roof with a unit leg dropping a unit short of its east end",
    template: ["2371", "..8."],
  },
  {
    glyph: "ל (Hebrew lamed)",
    prefix: "lamed",
    shape:
      "a unit step, a unit stroke rising from the west end of a unit stroke and another dropping from its east end",
    template: ["4.", "a5", ".8"],
  },
  {
    glyph: "ת (Hebrew tav)",
    prefix: "tav",
    shape:
      "a unit roof on two unit legs, the west leg kicking a unit foot out to the west",
    template: [".65", "298"],
  },
] as const satisfies readonly LetterFacts[];

/** The Katakana letters. */
export const KATAKANA_LETTERS = [
  {
    aliases: { Southeast: "the Hebrew ב (bet)" },
    glyph: "ユ (katakana yu)",
    prefix: "yu",
    shape:
      "a unit stroke turning down into a base stroke that runs a unit past the turn",
    template: ["25.", "2b1"],
  },
] as const satisfies readonly LetterFacts[];
