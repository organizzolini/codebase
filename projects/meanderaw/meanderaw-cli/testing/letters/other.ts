import type { LetterFixture } from "./letter-fixture";

// 🔑 Public Constants

/** Drawn fixtures of the Greek, Hangul, Hanzi, Hebrew and Katakana letters. */
export const OTHER_FIXTURES: readonly LetterFixture[] = [
  {
    aliases: [],
    orientations: {
      "05x06y65000ca500c0a50c0690c6900a9000":
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
      "05x06y00650069c0690c0a50c00a5c000a90":
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
      "07x04y6333350a5006900a5690000a9000":
        "SoutheastHalf SouthwestHalf Northeast Northwest",
      "07x04y0065000069a5006900a50a333390":
        "Southeast Southwest NortheastHalf NorthwestHalf",
    },
    prefix: "delta",
    script: "Greek",
  },
  {
    aliases: [],
    orientations: {
      "04x05y4040a5c00ed069c08080":
        "SoutheastHalf Southwest NortheastHalf Northwest",
      "04x05y4040c690ed00ca508080":
        "Southeast SouthwestHalf Northeast NorthwestHalf",
      "06x03y2506100a790023b310":
        "SoutheastThreeQuarter SouthwestQuarter NortheastThreeQuarter NorthwestQuarter",
      "06x03y23731006b500290a10":
        "SoutheastQuarter SouthwestThreeQuarter NortheastQuarter NorthwestThreeQuarter",
    },
    prefix: "kappa",
    script: "Greek",
  },
  {
    aliases: [],
    orientations: {
      "04x04y25000a5006902900":
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
      "04x04y06106900a5000a10":
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
      "05x03y40040a56900a900":
        "SoutheastHalf SouthwestHalf Northeast Northwest",
      "05x03y0650069a5080080":
        "Southeast Southwest NortheastHalf NorthwestHalf",
    },
    prefix: "lambda",
    script: "Greek",
  },
  {
    aliases: [],
    orientations: {
      "04x04y4000a35063908000":
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
      "04x04y00406390a3500080":
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
      "05x03y065000cc0029a10":
        "Southeast Southwest NortheastHalf NorthwestHalf",
      "05x03y256100cc000a900":
        "SoutheastHalf SouthwestHalf Northeast Northwest",
    },
    prefix: "omega",
    script: "Greek",
  },
  {
    aliases: [
      [
        "the hanzi 中 (zhong)",
        "Southeast SoutheastHalf Southwest SouthwestHalf Northeast NortheastHalf Northwest NorthwestHalf",
      ],
    ],
    orientations: {
      "04x04y04006f50af900800":
        "Southeast SoutheastHalf Southwest SouthwestHalf Northeast NortheastHalf Northwest NorthwestHalf",
      "05x03y065002ff100a900":
        "SoutheastQuarter SoutheastThreeQuarter SouthwestQuarter SouthwestThreeQuarter NortheastQuarter NortheastThreeQuarter NorthwestQuarter NorthwestThreeQuarter",
    },
    prefix: "phi",
    script: "Greek",
  },
  {
    aliases: [],
    orientations: {
      "04x03y04006f508880": "SoutheastHalf SouthwestHalf Northeast Northwest",
      "04x03y4440af900800": "Southeast Southwest NortheastHalf NorthwestHalf",
      "04x03y06102f100a10":
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
      "04x03y25002f102900":
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
    },
    prefix: "psi",
    script: "Greek",
  },
  {
    aliases: [
      ["the Latin d", "SoutheastHalf Northwest"],
      [
        "the Latin P and the isolated Arabic م (meem)",
        "Southeast NorthwestHalf",
      ],
    ],
    orientations: {
      "03x03y400e50a90": "SouthwestHalf Northeast",
      "03x03y0406d0a90": "SoutheastHalf Northwest",
      "03x03y650ad0080": "Southwest NortheastHalf",
      "03x03y650e90800": "Southeast NorthwestHalf",
      "04x02y6500ab10": "SoutheastThreeQuarter NorthwestQuarter",
      "04x02y06502b90": "SouthwestQuarter NortheastThreeQuarter",
      "04x02y6710a900": "SouthwestThreeQuarter NortheastQuarter",
      "04x02y27500a90": "SoutheastQuarter NorthwestThreeQuarter",
    },
    prefix: "rho",
    script: "Greek",
  },
  {
    aliases: [],
    orientations: {
      "04x04y6310a5006900a310":
        "Southeast SouthwestHalf Northeast NorthwestHalf",
      "04x04y235006900a502390":
        "SoutheastHalf Southwest NortheastHalf Northwest",
      "05x03y40040c65c0a9a90":
        "SoutheastThreeQuarter SouthwestQuarter NortheastThreeQuarter NorthwestQuarter",
      "05x03y65650ca9c080080":
        "SoutheastQuarter SouthwestThreeQuarter NortheastQuarter NorthwestThreeQuarter",
    },
    prefix: "sigma",
    script: "Greek",
  },
  {
    aliases: [["the katakana ヒ (hi)", "SoutheastHalf Northwest"]],
    orientations: {
      "03x03y400e10a10": "SoutheastHalf Northwest",
      "03x03y0402d0290": "SouthwestHalf Northeast",
      "03x03y610e10800": "Southwest NortheastHalf",
      "03x03y2502d0080": "Southeast NorthwestHalf",
      "04x02y4400ab10": "SouthwestThreeQuarter NortheastQuarter",
      "04x02y04402b90": "SoutheastQuarter NorthwestThreeQuarter",
      "04x02y27500880": "SouthwestQuarter NortheastThreeQuarter",
      "04x02y67108800": "SoutheastThreeQuarter NorthwestQuarter",
    },
    prefix: "kieuk",
    script: "Hangul",
  },
  {
    aliases: [
      [
        "the hangul ㅒ (yae)",
        "SoutheastQuarter SoutheastThreeQuarter SouthwestQuarter SouthwestThreeQuarter NortheastQuarter NortheastThreeQuarter NorthwestQuarter NorthwestThreeQuarter",
      ],
    ],
    orientations: {
      "03x04y440ed0ed0880":
        "SoutheastQuarter SoutheastThreeQuarter SouthwestQuarter SouthwestThreeQuarter NortheastQuarter NortheastThreeQuarter NorthwestQuarter NorthwestThreeQuarter",
      "05x02y277102bb10":
        "Southeast SoutheastHalf Southwest SouthwestHalf Northeast NortheastHalf Northwest NorthwestHalf",
    },
    prefix: "pieup",
    script: "Hangul",
  },
  {
    aliases: [],
    orientations: {
      "03x04y400e10e10800": "Southeast SouthwestHalf Northeast NorthwestHalf",
      "03x04y0402d02d0080": "SoutheastHalf Southwest NortheastHalf Northwest",
      "05x02y044002bb10":
        "SoutheastThreeQuarter SouthwestQuarter NortheastThreeQuarter NorthwestQuarter",
      "05x02y2771008800":
        "SoutheastQuarter SouthwestThreeQuarter NortheastQuarter NorthwestThreeQuarter",
    },
    prefix: "ya",
    script: "Hangul",
  },
  {
    aliases: [],
    orientations: {
      "03x04y400e10e10800": "SoutheastHalf Southwest NortheastHalf Northwest",
      "03x04y0402d02d0080": "Southeast SouthwestHalf Northeast NorthwestHalf",
      "05x02y044002bb10":
        "SoutheastQuarter SouthwestThreeQuarter NortheastQuarter NorthwestThreeQuarter",
      "05x02y2771008800":
        "SoutheastThreeQuarter SouthwestQuarter NortheastThreeQuarter NorthwestQuarter",
    },
    prefix: "yeo",
    script: "Hangul",
  },
  {
    aliases: [],
    orientations: {
      "03x04y400e10e10800":
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
      "03x04y0402d02d0080":
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
      "05x02y044002bb10": "Southeast Southwest NortheastHalf NorthwestHalf",
      "05x02y2771008800": "SoutheastHalf SouthwestHalf Northeast Northwest",
    },
    prefix: "yo",
    script: "Hangul",
  },
  {
    aliases: [],
    orientations: {
      "03x04y400e10e10800":
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
      "03x04y0402d02d0080":
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
      "05x02y044002bb10": "SoutheastHalf SouthwestHalf Northeast Northwest",
      "05x02y2771008800": "Southeast Southwest NortheastHalf NorthwestHalf",
    },
    prefix: "yu",
    script: "Hangul",
  },
  {
    aliases: [],
    orientations: {
      "04x04y6350a5c069c0a390":
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
      "04x04y6350c690ca50a390":
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
      "05x03y63350c65c0a9a90":
        "SoutheastHalf SouthwestHalf Northeast Northwest",
      "05x03y65650ca9c0a3390":
        "Southeast Southwest NortheastHalf NorthwestHalf",
    },
    prefix: "ao",
    script: "Hanzi",
  },
  {
    aliases: [],
    orientations: {
      "04x03y04002f102b10": "SoutheastHalf SouthwestHalf Northeast Northwest",
      "04x03y4400ef108800":
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
      "04x03y04402fd00880":
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
      "04x03y27102f100800": "Southeast Southwest NortheastHalf NorthwestHalf",
    },
    prefix: "gan",
    script: "Hanzi",
  },
  {
    aliases: [],
    orientations: {
      "04x04y04006f50efd0ab90":
        "SoutheastHalf SouthwestHalf Northeast Northwest",
      "04x04y6750efd0af900800":
        "Southeast Southwest NortheastHalf NorthwestHalf",
      "05x03y67500eff10ab900":
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
      "05x03y067502ffd00ab90":
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
    },
    prefix: "jia",
    script: "Hanzi",
  },
  {
    aliases: [],
    orientations: {
      "05x04y044002ff102ff1008800":
        "Southeast SoutheastQuarter SoutheastHalf SoutheastThreeQuarter Southwest SouthwestQuarter SouthwestHalf SouthwestThreeQuarter Northeast NortheastQuarter NortheastHalf NortheastThreeQuarter Northwest NorthwestQuarter NorthwestHalf NorthwestThreeQuarter",
    },
    prefix: "jing",
    script: "Hanzi",
  },
  {
    aliases: [],
    orientations: {
      "03x04y650ed0ed0a90":
        "Southeast SoutheastHalf Southwest SouthwestHalf Northeast NortheastHalf Northwest NorthwestHalf",
      "05x02y67750abb90":
        "SoutheastQuarter SoutheastThreeQuarter SouthwestQuarter SouthwestThreeQuarter NortheastQuarter NortheastThreeQuarter NorthwestQuarter NorthwestThreeQuarter",
    },
    prefix: "mu",
    script: "Hanzi",
  },
  {
    aliases: [],
    orientations: {
      "04x03y04000e102b10": "Southeast NorthwestHalf",
      "04x03y4000e7108800": "SoutheastQuarter NorthwestThreeQuarter",
      "04x03y04002d002b10": "Southwest NortheastHalf",
      "04x03y004027d00880": "SouthwestThreeQuarter NortheastQuarter",
      "04x03y4400eb108000": "SouthwestQuarter NortheastThreeQuarter",
      "04x03y04402bd00080": "SoutheastThreeQuarter NorthwestQuarter",
      "04x03y27100e100800": "SouthwestHalf Northeast",
      "04x03y27102d000800": "SoutheastHalf Northwest",
    },
    prefix: "shang",
    script: "Hanzi",
  },
  {
    aliases: [],
    orientations: {
      "04x05y04006f50efd0af900800":
        "Southeast SoutheastHalf Southwest SouthwestHalf Northeast NortheastHalf Northwest NorthwestHalf",
      "06x03y0675002fff100ab900":
        "SoutheastQuarter SoutheastThreeQuarter SouthwestQuarter SouthwestThreeQuarter NortheastQuarter NortheastThreeQuarter NorthwestQuarter NorthwestThreeQuarter",
    },
    prefix: "shen",
    script: "Hanzi",
  },
  {
    aliases: [],
    orientations: {
      "04x03y6750efd0ab90":
        "Southeast SoutheastQuarter SoutheastHalf SoutheastThreeQuarter Southwest SouthwestQuarter SouthwestHalf SouthwestThreeQuarter Northeast NortheastQuarter NortheastHalf NortheastThreeQuarter Northwest NorthwestQuarter NorthwestHalf NorthwestThreeQuarter",
    },
    prefix: "tian",
    script: "Hanzi",
  },
  {
    aliases: [],
    orientations: {
      "04x04y6500ca50c690a900":
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
      "04x04y065069c0a5c00a90":
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
      "05x03y63350a56900a900":
        "SoutheastHalf SouthwestHalf Northeast Northwest",
      "05x03y0650069a50a3390":
        "Southeast Southwest NortheastHalf NorthwestHalf",
    },
    prefix: "tu",
    script: "Hanzi",
  },
  {
    aliases: [
      ["the hanzi 士 (shi)", "Southeast Southwest NortheastHalf NorthwestHalf"],
    ],
    orientations: {
      "04x03y04002f102b10": "Southeast Southwest NortheastHalf NorthwestHalf",
      "04x03y4400ef108800":
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
      "04x03y04402fd00880":
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
      "04x03y27102f100800": "SoutheastHalf SouthwestHalf Northeast Northwest",
    },
    prefix: "tuSoil",
    script: "Hanzi",
  },
  {
    aliases: [],
    orientations: {
      "04x03y4440efd08880":
        "SoutheastQuarter SoutheastThreeQuarter SouthwestQuarter SouthwestThreeQuarter NortheastQuarter NortheastThreeQuarter NorthwestQuarter NorthwestThreeQuarter",
      "04x03y27102f102b10":
        "Southeast SoutheastHalf Southwest SouthwestHalf Northeast NortheastHalf Northwest NorthwestHalf",
    },
    prefix: "wang",
    script: "Hanzi",
  },
  {
    aliases: [],
    orientations: {
      "04x04y04006f50efd0ab90":
        "Southeast Southwest NortheastHalf NorthwestHalf",
      "04x04y6750efd0af900800":
        "SoutheastHalf SouthwestHalf Northeast Northwest",
      "05x03y67500eff10ab900":
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
      "05x03y067502ffd00ab90":
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
    },
    prefix: "you",
    script: "Hanzi",
  },
  {
    aliases: [],
    orientations: {
      "03x04y0400c02d0080": "SouthwestQuarter NortheastThreeQuarter",
      "03x04y400c00e10800": "SoutheastThreeQuarter NorthwestQuarter",
      "03x04y400e10c00800": "SouthwestThreeQuarter NortheastQuarter",
      "03x04y0402d00c0080": "SoutheastQuarter NorthwestThreeQuarter",
      "05x02y040002b310": "SouthwestHalf Northeast",
      "05x02y0040023b10": "SoutheastHalf Northwest",
      "05x02y2371000800": "Southwest NortheastHalf",
      "05x02y2731008000": "Southeast NorthwestHalf",
    },
    prefix: "dalet",
    script: "Hebrew",
  },
  {
    aliases: [],
    orientations: {
      "03x03y400a50080": "Southwest SouthwestHalf Northeast NortheastHalf",
      "03x03y040690800": "Southeast SoutheastHalf Northwest NorthwestHalf",
      "04x02y25000a10":
        "SoutheastQuarter SoutheastThreeQuarter NorthwestQuarter NorthwestThreeQuarter",
      "04x02y06102900":
        "SouthwestQuarter SouthwestThreeQuarter NortheastQuarter NortheastThreeQuarter",
    },
    prefix: "lamed",
    script: "Hebrew",
  },
  {
    aliases: [],
    orientations: {
      "03x03y400a50290": "SouthwestQuarter NortheastThreeQuarter",
      "03x03y610a50080": "SouthwestThreeQuarter NortheastQuarter",
      "03x03y040690a10": "SoutheastThreeQuarter NorthwestQuarter",
      "03x03y250690800": "SoutheastQuarter NorthwestThreeQuarter",
      "04x02y4610a900": "SouthwestHalf Northeast",
      "04x02y25400a90": "SoutheastHalf Northwest",
      "04x02y65008a10": "Southeast NorthwestHalf",
      "04x02y06502980": "Southwest NortheastHalf",
    },
    prefix: "tav",
    script: "Hebrew",
  },
  {
    aliases: [["the Hebrew ב (bet)", "Southeast NorthwestHalf"]],
    orientations: {
      "03x03y400e50880": "SouthwestQuarter NortheastThreeQuarter",
      "03x03y0406d0880": "SoutheastThreeQuarter NorthwestQuarter",
      "03x03y440ad0080": "SouthwestThreeQuarter NortheastQuarter",
      "03x03y440e90800": "SoutheastQuarter NorthwestThreeQuarter",
      "04x02y06102b10": "Southwest NortheastHalf",
      "04x02y25002b10": "Southeast NorthwestHalf",
      "04x02y27100a10": "SoutheastHalf Northwest",
      "04x02y27102900": "SouthwestHalf Northeast",
    },
    prefix: "yu",
    script: "Katakana",
  },
];
