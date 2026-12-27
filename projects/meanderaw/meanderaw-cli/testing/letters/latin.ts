import type { LetterFixture } from "./letter-fixture";

// 🔑 Public Constants

/** Drawn fixtures of the Latin letters. */
export const LATIN_FIXTURES: readonly LetterFixture[] = [
  {
    aliases: [
      [
        "the Greek Α (alpha)",
        "Southeast Southwest NortheastHalf NorthwestHalf",
      ],
      [
        "the hangul ㅂ (bieup)",
        "SoutheastHalf SouthwestHalf Northeast Northwest",
      ],
    ],
    orientations: {
      "03x03y440ed0a90": "SoutheastHalf SouthwestHalf Northeast Northwest",
      "03x03y650ed0880": "Southeast Southwest NortheastHalf NorthwestHalf",
      "04x02y6710ab10":
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
      "04x02y27502b90":
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
    },
    prefix: "a",
    script: "Latin",
  },
  {
    aliases: [
      [
        "the Greek Β (beta), the Greek Θ (theta), and the hanzi 日 (ri)",
        "Southeast SoutheastHalf Southwest SouthwestHalf Northeast NortheastHalf Northwest NorthwestHalf",
      ],
    ],
    orientations: {
      "03x03y650ed0a90":
        "Southeast SoutheastHalf Southwest SouthwestHalf Northeast NortheastHalf Northwest NorthwestHalf",
      "04x02y6750ab90":
        "SoutheastQuarter SoutheastThreeQuarter SouthwestQuarter SouthwestThreeQuarter NortheastQuarter NortheastThreeQuarter NorthwestQuarter NorthwestThreeQuarter",
    },
    prefix: "b",
    script: "Latin",
  },
  {
    aliases: [
      [
        "the hanzi 匚 (fang) and the hangul ㄷ (digeut)",
        "Southeast SouthwestHalf Northeast NorthwestHalf",
      ],
      [
        "the katakana コ (ko) and the Hebrew כ (kaf)",
        "SoutheastHalf Southwest NortheastHalf Northwest",
      ],
    ],
    orientations: {
      "03x02y440a90":
        "SoutheastThreeQuarter SouthwestQuarter NortheastThreeQuarter NorthwestQuarter",
      "03x02y610a10": "Southeast SouthwestHalf Northeast NorthwestHalf",
      "03x02y250290": "SoutheastHalf Southwest NortheastHalf Northwest",
      "03x02y650880":
        "SoutheastQuarter SouthwestThreeQuarter NortheastQuarter NorthwestThreeQuarter",
    },
    prefix: "c",
    script: "Latin",
  },
  {
    aliases: [
      [
        "the Greek Ε (epsilon) and the hangul ㅌ (tieut)",
        "Southeast SouthwestHalf Northeast NorthwestHalf",
      ],
      [
        "the hanzi 山 (shan)",
        "SoutheastThreeQuarter SouthwestQuarter NortheastThreeQuarter NorthwestQuarter",
      ],
      [
        "the katakana ヨ (yo)",
        "SoutheastHalf Southwest NortheastHalf Northwest",
      ],
    ],
    orientations: {
      "03x03y610e10a10": "Southeast SouthwestHalf Northeast NorthwestHalf",
      "03x03y2502d0290": "SoutheastHalf Southwest NortheastHalf Northwest",
      "04x02y4440ab90":
        "SoutheastThreeQuarter SouthwestQuarter NortheastThreeQuarter NorthwestQuarter",
      "04x02y67508880":
        "SoutheastQuarter SouthwestThreeQuarter NortheastQuarter NorthwestThreeQuarter",
    },
    prefix: "e",
    script: "Latin",
  },
  {
    aliases: [],
    orientations: {
      "03x03y400e10a10": "SouthwestHalf Northeast",
      "03x03y0402d0290": "SoutheastHalf Northwest",
      "03x03y610e10800": "Southeast NorthwestHalf",
      "03x03y2502d0080": "Southwest NortheastHalf",
      "04x02y4400ab10": "SoutheastThreeQuarter NorthwestQuarter",
      "04x02y04402b90": "SouthwestQuarter NortheastThreeQuarter",
      "04x02y27500880": "SoutheastQuarter NorthwestThreeQuarter",
      "04x02y67108800": "SouthwestThreeQuarter NortheastQuarter",
    },
    prefix: "f",
    script: "Latin",
  },
  {
    aliases: [
      [
        "the Greek Η (eta) and the hangul ㅐ (ae)",
        "Southeast SoutheastHalf Southwest SouthwestHalf Northeast NortheastHalf Northwest NorthwestHalf",
      ],
      [
        "the hanzi 工 (gong) and the katakana エ (e)",
        "SoutheastQuarter SoutheastThreeQuarter SouthwestQuarter SouthwestThreeQuarter NortheastQuarter NortheastThreeQuarter NorthwestQuarter NorthwestThreeQuarter",
      ],
    ],
    orientations: {
      "03x03y440ed0880":
        "Southeast SoutheastHalf Southwest SouthwestHalf Northeast NortheastHalf Northwest NorthwestHalf",
      "04x02y27102b10":
        "SoutheastQuarter SoutheastThreeQuarter SouthwestQuarter SouthwestThreeQuarter NortheastQuarter NortheastThreeQuarter NorthwestQuarter NorthwestThreeQuarter",
    },
    prefix: "h",
    script: "Latin",
  },
  {
    aliases: [
      [
        "the Greek Ι (iota), the hangul ㅣ (i), the Hebrew ו (vav), the Hebrew ן (final nun), and the isolated Arabic ا (alef), أ (alef with hamza above), إ (alef with hamza below), and آ (alef with madda above)",
        "Southeast SoutheastHalf Southwest SouthwestHalf Northeast NortheastHalf Northwest NorthwestHalf",
      ],
      [
        "the hangul ㅡ (eu) and the hanzi 一 (yi)",
        "SoutheastQuarter SoutheastThreeQuarter SouthwestQuarter SouthwestThreeQuarter NortheastQuarter NortheastThreeQuarter NorthwestQuarter NorthwestThreeQuarter",
      ],
    ],
    orientations: {
      "02x02y4080":
        "Southeast SoutheastHalf Southwest SouthwestHalf Northeast NortheastHalf Northwest NorthwestHalf",
      "03x01y210":
        "SoutheastQuarter SoutheastThreeQuarter SouthwestQuarter SouthwestThreeQuarter NortheastQuarter NortheastThreeQuarter NorthwestQuarter NorthwestThreeQuarter",
    },
    prefix: "i",
    script: "Latin",
  },
  {
    aliases: [
      [
        "the Greek Γ (gamma)",
        "SoutheastQuarter SouthwestHalf Northeast NorthwestThreeQuarter",
      ],
      [
        "the hangul ㄱ (giyeok) and the Hebrew ר (resh)",
        "SoutheastHalf SouthwestThreeQuarter NortheastQuarter Northwest",
      ],
      [
        "the hangul ㄴ (nieun)",
        "Southeast SouthwestQuarter NortheastThreeQuarter NorthwestHalf",
      ],
    ],
    orientations: {
      "03x02y400a10":
        "Southeast SouthwestQuarter NortheastThreeQuarter NorthwestHalf",
      "03x02y040290":
        "SoutheastThreeQuarter Southwest NortheastHalf NorthwestQuarter",
      "03x02y250080":
        "SoutheastHalf SouthwestThreeQuarter NortheastQuarter Northwest",
      "03x02y610800":
        "SoutheastQuarter SouthwestHalf Northeast NorthwestThreeQuarter",
    },
    prefix: "l",
    script: "Latin",
  },
  {
    aliases: [
      ["the Greek Μ (mu)", "Southeast Southwest NortheastHalf NorthwestHalf"],
    ],
    orientations: {
      "04x03y4040c4c0ab90": "SoutheastHalf SouthwestHalf Northeast Northwest",
      "04x03y6310e100a310":
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
      "04x03y6750c8c08080": "Southeast Southwest NortheastHalf NorthwestHalf",
      "04x03y235002d02390":
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
    },
    prefix: "m",
    script: "Latin",
  },
  {
    aliases: [
      ["the Greek Ν (nu)", "Southeast SoutheastHalf Northwest NorthwestHalf"],
    ],
    orientations: {
      "04x03y4650ccc0a980": "Southwest SouthwestHalf Northeast NortheastHalf",
      "04x03y6310a3502390":
        "SouthwestQuarter SouthwestThreeQuarter NortheastQuarter NortheastThreeQuarter",
      "04x03y6540ccc08a90": "Southeast SoutheastHalf Northwest NorthwestHalf",
      "04x03y23506390a310":
        "SoutheastQuarter SoutheastThreeQuarter NorthwestQuarter NorthwestThreeQuarter",
    },
    prefix: "n",
    script: "Latin",
  },
  {
    aliases: [
      [
        "the Greek Ο (omicron), the katakana ロ (ro), the hanzi 口 (kou), the hangul ㅁ (mieum), the Hebrew ם (final mem), and the isolated Arabic ه (heh) and ة (teh marbuta)",
        "Southeast SoutheastQuarter SoutheastHalf SoutheastThreeQuarter Southwest SouthwestQuarter SouthwestHalf SouthwestThreeQuarter Northeast NortheastQuarter NortheastHalf NortheastThreeQuarter Northwest NorthwestQuarter NorthwestHalf NorthwestThreeQuarter",
      ],
    ],
    orientations: {
      "03x02y650a90":
        "Southeast SoutheastQuarter SoutheastHalf SoutheastThreeQuarter Southwest SouthwestQuarter SouthwestHalf SouthwestThreeQuarter Northeast NortheastQuarter NortheastHalf NortheastThreeQuarter Northwest NorthwestQuarter NorthwestHalf NorthwestThreeQuarter",
    },
    prefix: "o",
    script: "Latin",
  },
  {
    aliases: [],
    orientations: {
      "03x03y610a50290": "Southeast SoutheastHalf Northwest NorthwestHalf",
      "03x03y250690a10": "Southwest SouthwestHalf Northeast NortheastHalf",
      "04x02y4650a980":
        "SoutheastQuarter SoutheastThreeQuarter NorthwestQuarter NorthwestThreeQuarter",
      "04x02y65408a90":
        "SouthwestQuarter SouthwestThreeQuarter NortheastQuarter NortheastThreeQuarter",
    },
    prefix: "s",
    script: "Latin",
  },
  {
    aliases: [
      [
        "the Greek Τ (tau), the hanzi 丁 (ding), and the hangul ㅜ (u)",
        "Southeast Southwest NortheastHalf NorthwestHalf",
      ],
      [
        "the hangul ㅓ (eo)",
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
      ],
      ["the hangul ㅗ (o)", "SoutheastHalf SouthwestHalf Northeast Northwest"],
      [
        "the katakana ト (to) and the hangul ㅏ (a)",
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
      ],
    ],
    orientations: {
      "03x03y400e10800":
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
      "03x03y0402d0080":
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
      "04x02y04002b10": "SoutheastHalf SouthwestHalf Northeast Northwest",
      "04x02y27100800": "Southeast Southwest NortheastHalf NorthwestHalf",
    },
    prefix: "t",
    script: "Latin",
  },
  {
    aliases: [
      [
        "the Greek Π (pi) and the Hebrew ח (het)",
        "SoutheastHalf SouthwestHalf Northeast Northwest",
      ],
      ["the hanzi 凵 (kan)", "Southeast Southwest NortheastHalf NorthwestHalf"],
    ],
    orientations: {
      "03x02y440a90": "Southeast Southwest NortheastHalf NorthwestHalf",
      "03x02y610a10":
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
      "03x02y250290":
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
      "03x02y650880": "SoutheastHalf SouthwestHalf Northeast Northwest",
    },
    prefix: "u",
    script: "Latin",
  },
  {
    aliases: [],
    orientations: {
      "04x03y4040c4c0ab90": "Southeast Southwest NortheastHalf NorthwestHalf",
      "04x03y6310e100a310":
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
      "04x03y6750c8c08080": "SoutheastHalf SouthwestHalf Northeast Northwest",
      "04x03y235002d02390":
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
    },
    prefix: "w",
    script: "Latin",
  },
  {
    aliases: [
      [
        "the Greek Χ (chi) and the hanzi 十 (shi)",
        "Southeast SoutheastQuarter SoutheastHalf SoutheastThreeQuarter Southwest SouthwestQuarter SouthwestHalf SouthwestThreeQuarter Northeast NortheastQuarter NortheastHalf NortheastThreeQuarter Northwest NorthwestQuarter NorthwestHalf NorthwestThreeQuarter",
      ],
    ],
    orientations: {
      "04x03y04002f100800":
        "Southeast SoutheastQuarter SoutheastHalf SoutheastThreeQuarter Southwest SouthwestQuarter SouthwestHalf SouthwestThreeQuarter Northeast NortheastQuarter NortheastHalf NortheastThreeQuarter Northwest NorthwestQuarter NorthwestHalf NorthwestThreeQuarter",
    },
    prefix: "x",
    script: "Latin",
  },
  {
    aliases: [
      [
        "the Greek Υ (upsilon)",
        "Southeast Southwest NortheastHalf NorthwestHalf",
      ],
    ],
    orientations: {
      "04x03y04006b508080": "SoutheastHalf SouthwestHalf Northeast Northwest",
      "04x03y4040a7900800": "Southeast Southwest NortheastHalf NorthwestHalf",
      "04x03y06102d000a10":
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
      "04x03y25000e102900":
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
    },
    prefix: "y",
    script: "Latin",
  },
  {
    aliases: [
      [
        "the Greek Ζ (zeta) and the hangul ㄹ (rieul)",
        "Southeast SoutheastHalf Northwest NorthwestHalf",
      ],
    ],
    orientations: {
      "03x03y610a50290": "Southwest SouthwestHalf Northeast NortheastHalf",
      "03x03y250690a10": "Southeast SoutheastHalf Northwest NorthwestHalf",
      "04x02y4650a980":
        "SouthwestQuarter SouthwestThreeQuarter NortheastQuarter NortheastThreeQuarter",
      "04x02y65408a90":
        "SoutheastQuarter SoutheastThreeQuarter NorthwestQuarter NorthwestThreeQuarter",
    },
    prefix: "z",
    script: "Latin",
  },
];
