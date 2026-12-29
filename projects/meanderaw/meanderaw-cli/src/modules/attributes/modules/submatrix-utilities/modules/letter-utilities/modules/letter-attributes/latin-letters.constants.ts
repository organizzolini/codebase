import type { LetterFacts } from "../../letter.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The Latin letters. */
export const LATIN_LETTERS = [
  {
    aliases: {
      Southeast: "the Greek Α (alpha)",
      SoutheastHalf: "the hangul ㅂ (bieup)",
    },
    glyph: "A",
    prefix: "a",
    shape: "a closed end, a crossbar, and two legs, legs pointing south",
    template: ["65", "ed", "88"],
  },
  {
    aliases: {
      Southeast:
        "the Greek Β (beta), the Greek Θ (theta), and the hanzi 日 (ri)",
    },
    glyph: "B",
    prefix: "b",
    shape: "two unit squares sharing an edge, squares stacked north to south",
    template: ["65", "ed", "a9"],
  },
  {
    aliases: {
      Southeast: "the hanzi 匚 (fang) and the hangul ㄷ (digeut)",
      SoutheastHalf: "the katakana コ (ko) and the Hebrew כ (kaf)",
    },
    glyph: "C",
    prefix: "c",
    shape: "a unit square missing one side, open to the east",
    template: ["61", "a1"],
  },
  {
    aliases: {
      Southeast: "the Greek Ε (epsilon) and the hangul ㅌ (tieut)",
      SoutheastHalf: "the katakana ヨ (yo)",
      SoutheastThreeQuarter: "the hanzi 山 (shan)",
    },
    glyph: "E",
    prefix: "e",
    shape: "a spine with three equal prongs, prongs pointing east",
    template: ["61", "e1", "a1"],
  },
  {
    glyph: "F",
    prefix: "f",
    shape:
      "a spine with prongs at one end and the middle, prongs pointing east",
    template: ["61", "e1", "8."],
  },
  {
    aliases: {
      Southeast: "the Greek Η (eta) and the hangul ㅐ (ae)",
      SoutheastQuarter: "the hanzi 工 (gong) and the katakana エ (e)",
    },
    glyph: "H",
    prefix: "h",
    shape: "two parallel posts joined at their middles, posts vertical",
    template: ["44", "ed", "88"],
  },
  {
    aliases: {
      Southeast:
        "the Greek Ι (iota), the hangul ㅣ (i), the Hebrew ו (vav), the Hebrew ן (final nun), and the isolated Arabic ا (alef), أ (alef with hamza above), إ (alef with hamza below), and آ (alef with madda above)",
      SoutheastQuarter: "the hangul ㅡ (eu) and the hanzi 一 (yi)",
    },
    glyph: "I",
    prefix: "i",
    shape: "a single straight edge, drawn vertically",
    template: ["4", "8"],
  },
  {
    aliases: {
      Southeast: "the hangul ㄴ (nieun)",
      SoutheastHalf: "the hangul ㄱ (giyeok) and the Hebrew ר (resh)",
      SoutheastQuarter: "the Greek Γ (gamma)",
    },
    glyph: "L",
    prefix: "l",
    shape: "two unit strokes meeting at a corner, foot pointing east",
    template: ["4.", "a1"],
  },
  {
    aliases: { Southeast: "the Greek Μ (mu)" },
    glyph: "M",
    prefix: "m",
    shape:
      "three legs hanging from a bar, the middle one half as long, legs pointing south",
    template: ["675", "c8c", "8.8"],
  },
  {
    aliases: { Southeast: "the Greek Ν (nu)" },
    glyph: "N",
    prefix: "n",
    shape: "two posts joined by a stepped diagonal, posts vertical",
    template: ["654", "ccc", "8a9"],
  },
  {
    aliases: {
      Southeast:
        "the Greek Ο (omicron), the katakana ロ (ro), the hanzi 口 (kou), the hangul ㅁ (mieum), the Hebrew ם (final mem), and the isolated Arabic ه (heh) and ة (teh marbuta)",
    },
    glyph: "O",
    prefix: "o",
    shape: "a closed unit square",
    template: ["65", "a9"],
  },
  {
    glyph: "S",
    prefix: "s",
    shape: "three bars joined into a serpentine, bars horizontal",
    template: ["61", "a5", "29"],
  },
  {
    aliases: {
      Southeast:
        "the Greek Τ (tau), the hanzi 丁 (ding), and the hangul ㅜ (u)",
      SoutheastHalf: "the hangul ㅗ (o)",
      SoutheastQuarter: "the hangul ㅓ (eo)",
      SoutheastThreeQuarter: "the katakana ト (to) and the hangul ㅏ (a)",
    },
    glyph: "T",
    prefix: "t",
    shape: "a bar with a unit stem from its middle, stem pointing south",
    template: ["271", ".8."],
  },
  {
    aliases: {
      Southeast: "the hanzi 凵 (kan)",
      SoutheastHalf: "the Greek Π (pi) and the Hebrew ח (het)",
    },
    glyph: "U",
    prefix: "u",
    shape: "a unit square missing one side, open to the north",
    template: ["44", "a9"],
  },
  {
    glyph: "W",
    prefix: "w",
    shape:
      "three legs rising from a bar, the middle one half as long, legs pointing north",
    template: ["4.4", "c4c", "ab9"],
  },
  {
    aliases: { Southeast: "the Greek Χ (chi) and the hanzi 十 (shi)" },
    glyph: "X",
    prefix: "x",
    shape: "four unit arms from one crossing",
    template: [".4.", "2f1", ".8."],
  },
  {
    aliases: { Southeast: "the Greek Υ (upsilon)" },
    glyph: "Y",
    prefix: "y",
    shape: "two arms joining into a unit stem, stem pointing south",
    template: ["4.4", "a79", ".8."],
  },
  {
    aliases: { Southeast: "the Greek Ζ (zeta) and the hangul ㄹ (rieul)" },
    glyph: "Z",
    prefix: "z",
    shape: "three bars joined into a serpentine, mirroring S, bars horizontal",
    template: ["25", "69", "a1"],
  },
] as const satisfies readonly LetterFacts[];
