import type { LetterFixture } from "./letter-fixture";

// 🔑 Public Constants

/** Drawn fixtures of the Arabic forms ain to lam. */
export const ARABIC_FIXTURES_AIN_TO_LAM: readonly LetterFixture[] = [
  {
    aliases: [["the final Arabic غ (ghain)", "Southwest NortheastHalf"]],
    orientations: {
      "04x04y04004e50ce90a900": "SoutheastQuarter NorthwestThreeQuarter",
      "04x04y04006d40adc00a90": "SouthwestThreeQuarter NortheastQuarter",
      "04x04y6500ce508e900800": "SouthwestQuarter NortheastThreeQuarter",
      "04x04y06506dc0ad800800": "SoutheastThreeQuarter NorthwestQuarter",
      "05x03y63100a77100a900": "SoutheastHalf Northwest",
      "05x03y065002bb5002390": "Southeast NorthwestHalf",
      "05x03y065006bb10a3100": "Southwest NortheastHalf",
      "05x03y02350277900a900": "SouthwestHalf Northeast",
    },
    prefix: "ainFinal",
    script: "Arabic",
  },
  {
    aliases: [["the initial Arabic غ (ghain)", "Southwest NortheastHalf"]],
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
    prefix: "ainInitial",
    script: "Arabic",
  },
  {
    aliases: [["the isolated Arabic غ (ghain)", "Southwest NortheastHalf"]],
    orientations: {
      "04x03y4440adc00a90": "SouthwestThreeQuarter NortheastQuarter",
      "04x03y4440ce90a900": "SoutheastQuarter NorthwestThreeQuarter",
      "04x03y06106b10a310": "Southwest NortheastHalf",
      "04x03y6310a7100a10": "SoutheastHalf Northwest",
      "04x03y6500ce508880": "SouthwestQuarter NortheastThreeQuarter",
      "04x03y06506dc08880": "SoutheastThreeQuarter NorthwestQuarter",
      "04x03y25002b502390": "Southeast NorthwestHalf",
      "04x03y235027902900": "SouthwestHalf Northeast",
    },
    prefix: "ainIsolated",
    script: "Arabic",
  },
  {
    aliases: [["the medial Arabic غ (ghain)", "Southwest NortheastHalf"]],
    orientations: {
      "03x04y400e50ed0880": "SouthwestQuarter NortheastThreeQuarter",
      "03x04y0406d0ed0880": "SoutheastThreeQuarter NorthwestQuarter",
      "03x04y440ed0ad0080": "SouthwestThreeQuarter NortheastQuarter",
      "03x04y440ed0e90800": "SoutheastQuarter NorthwestThreeQuarter",
      "05x02y067102bb10": "Southwest NortheastHalf",
      "05x02y275002bb10": "Southeast NorthwestHalf",
      "05x02y277100ab10": "SoutheastHalf Northwest",
      "05x02y277102b900": "SouthwestHalf Northeast",
    },
    prefix: "ainMedial",
    script: "Arabic",
  },
  {
    aliases: [
      [
        "the final Arabic أ (alef with hamza above), إ (alef with hamza below), and آ (alef with madda above)",
        "SoutheastQuarter Southwest NortheastHalf NorthwestThreeQuarter",
      ],
    ],
    orientations: {
      "04x03y004000c02390":
        "Southeast SouthwestThreeQuarter NortheastQuarter NorthwestHalf",
      "04x03y4000c000a310":
        "SoutheastQuarter Southwest NortheastHalf NorthwestThreeQuarter",
      "04x03y6310c0008000":
        "SoutheastHalf SouthwestQuarter NortheastThreeQuarter Northwest",
      "04x03y235000c00080":
        "SoutheastThreeQuarter SouthwestHalf Northeast NorthwestQuarter",
    },
    prefix: "alefFinal",
    script: "Arabic",
  },
  {
    aliases: [
      [
        "the final Arabic ب (beh), ت (teh), and ث (theh)",
        "Southwest NortheastHalf",
      ],
    ],
    orientations: {
      "03x03y0400c0290": "SouthwestThreeQuarter NortheastQuarter",
      "03x03y400c00a10": "SoutheastQuarter NorthwestThreeQuarter",
      "03x03y610c00800": "SouthwestQuarter NortheastThreeQuarter",
      "03x03y2500c0080": "SoutheastThreeQuarter NorthwestQuarter",
      "04x02y4000a310": "Southwest NortheastHalf",
      "04x02y00402390": "Southeast NorthwestHalf",
      "04x02y23500080": "SouthwestHalf Northeast",
      "04x02y63108000": "SoutheastHalf Northwest",
    },
    prefix: "behFinal",
    script: "Arabic",
  },
  {
    aliases: [
      [
        "the initial Arabic ب (beh), ت (teh), ث (theh), ن (noon), ي (yeh), and ئ (yeh with hamza above)",
        "SoutheastThreeQuarter Southwest NortheastHalf NorthwestQuarter",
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
    prefix: "behInitial",
    script: "Arabic",
  },
  {
    aliases: [
      [
        "the isolated Arabic ب (beh), ت (teh), and ث (theh)",
        "Southeast Southwest NortheastHalf NorthwestHalf",
      ],
    ],
    orientations: {
      "03x03y610c00a10":
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
      "03x03y2500c0290":
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
      "04x02y4040a390": "Southeast Southwest NortheastHalf NorthwestHalf",
      "04x02y63508080": "SoutheastHalf SouthwestHalf Northeast Northwest",
    },
    prefix: "behIsolated",
    script: "Arabic",
  },
  {
    aliases: [
      [
        "the medial Arabic ب (beh), ت (teh), ث (theh), ن (noon), ي (yeh), and ئ (yeh with hamza above)",
        "Southeast Southwest NortheastHalf NorthwestHalf",
      ],
    ],
    orientations: {
      "03x03y400e10800":
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
      "03x03y0402d0080":
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
      "04x02y04002b10": "Southeast Southwest NortheastHalf NorthwestHalf",
      "04x02y27100800": "SoutheastHalf SouthwestHalf Northeast Northwest",
    },
    prefix: "behMedial",
    script: "Arabic",
  },
  {
    aliases: [["the final Arabic ذ (thal)", "Southwest NortheastHalf"]],
    orientations: {
      "03x04y400c40e90800": "SouthwestQuarter NortheastThreeQuarter",
      "03x04y400e50c80800": "SoutheastQuarter NorthwestThreeQuarter",
      "03x04y0404c0ad0080": "SoutheastThreeQuarter NorthwestQuarter",
      "03x04y0406d08c0080": "SouthwestThreeQuarter NortheastQuarter",
      "05x02y061002b310": "Southeast NorthwestHalf",
      "05x02y0250023b10": "Southwest NortheastHalf",
      "05x02y273100a100": "SouthwestHalf Northeast",
      "05x02y2371002900": "SoutheastHalf Northwest",
    },
    prefix: "dalFinal",
    script: "Arabic",
  },
  {
    aliases: [["the isolated Arabic ذ (thal)", "Southwest NortheastHalf"]],
    orientations: {
      "03x03y400c40a90": "SouthwestQuarter NortheastThreeQuarter",
      "03x03y0404c0a90": "SoutheastThreeQuarter NorthwestQuarter",
      "03x03y650c80800": "SoutheastQuarter NorthwestThreeQuarter",
      "03x03y6508c0080": "SouthwestThreeQuarter NortheastQuarter",
      "04x02y6100a310": "Southeast NorthwestHalf",
      "04x02y6310a100": "SouthwestHalf Northeast",
      "04x02y02502390": "Southwest NortheastHalf",
      "04x02y23500290": "SoutheastHalf Northwest",
    },
    prefix: "dalIsolated",
    script: "Arabic",
  },
  {
    aliases: [["the final Arabic ف (feh)", "Southwest NortheastHalf"]],
    orientations: {
      "03x05y400e50e90c00a10": "SoutheastQuarter NorthwestThreeQuarter",
      "03x05y0406d0ad00c0290": "SouthwestThreeQuarter NortheastQuarter",
      "03x05y610c00e50e90800": "SouthwestQuarter NortheastThreeQuarter",
      "03x05y2500c06d0ad0080": "SoutheastThreeQuarter NorthwestQuarter",
      "06x02y406500a3bb10": "Southwest NortheastHalf",
      "06x02y0650402bb390": "Southeast NorthwestHalf",
      "06x02y2773500a9080": "SouthwestHalf Northeast",
      "06x02y63771080a900": "SoutheastHalf Northwest",
    },
    prefix: "fehFinal",
    script: "Arabic",
  },
  {
    aliases: [
      [
        "the initial Arabic ف (feh), ٯ (dotless qaf), and ق (qaf)",
        "Southwest NortheastHalf",
      ],
    ],
    orientations: {
      "04x03y4000c650ab90": "SouthwestQuarter NortheastThreeQuarter",
      "04x03y004065c0ab90": "SoutheastThreeQuarter NorthwestQuarter",
      "04x03y6310e500a900": "SouthwestHalf Northeast",
      "04x03y06500ad02390": "Southwest NortheastHalf",
      "04x03y6500e900a310": "Southeast NorthwestHalf",
      "04x03y6750a9c00080": "SouthwestThreeQuarter NortheastQuarter",
      "04x03y6750ca908000": "SoutheastQuarter NorthwestThreeQuarter",
      "04x03y235006d00a90": "SoutheastHalf Northwest",
    },
    prefix: "fehInitial",
    script: "Arabic",
  },
  {
    aliases: [["the isolated Arabic ف (feh)", "Southwest NortheastHalf"]],
    orientations: {
      "03x04y610c00e50a90": "SouthwestQuarter NortheastThreeQuarter",
      "03x04y650ad00c0290": "SouthwestThreeQuarter NortheastQuarter",
      "03x04y650e90c00a10": "SoutheastQuarter NorthwestThreeQuarter",
      "03x04y2500c06d0a90": "SoutheastThreeQuarter NorthwestQuarter",
      "05x02y40650a3b90": "Southwest NortheastHalf",
      "05x02y65040ab390": "Southeast NorthwestHalf",
      "05x02y67350a9080": "SouthwestHalf Northeast",
      "05x02y6375080a90": "SoutheastHalf Northwest",
    },
    prefix: "fehIsolated",
    script: "Arabic",
  },
  {
    aliases: [
      [
        "the medial Arabic ف (feh), ٯ (dotless qaf), and ق (qaf)",
        "Southwest NortheastHalf",
      ],
    ],
    orientations: {
      "04x04y4000c650eb908000": "SouthwestQuarter NortheastThreeQuarter",
      "04x04y4000e750ca908000": "SoutheastQuarter NorthwestThreeQuarter",
      "04x04y004065c0abd00080": "SoutheastThreeQuarter NorthwestQuarter",
      "04x04y004067d0a9c00080": "SouthwestThreeQuarter NortheastQuarter",
      "05x03y065000ad0023b10": "Southwest NortheastHalf",
      "05x03y065000e9002b310": "Southeast NorthwestHalf",
      "05x03y273100e5000a900": "SouthwestHalf Northeast",
      "05x03y2371006d000a900": "SoutheastHalf Northwest",
    },
    prefix: "fehMedial",
    script: "Arabic",
  },
  {
    aliases: [
      ["the final Arabic ج (jeem) and خ (khah)", "Southwest NortheastHalf"],
    ],
    orientations: {
      "04x04y4000c040a5c00a90": "SouthwestThreeQuarter NortheastQuarter",
      "04x04y004040c0c690a900": "SoutheastQuarter NorthwestThreeQuarter",
      "04x04y6500ca5080c00080": "SouthwestQuarter NortheastThreeQuarter",
      "04x04y065069c0c0808000": "SoutheastThreeQuarter NorthwestQuarter",
      "05x03y63100a50000a310": "SoutheastHalf Northwest",
      "05x03y2350000a5002390": "Southeast NorthwestHalf",
      "05x03y0631069000a3100": "Southwest NortheastHalf",
      "05x03y023500069023900": "SouthwestHalf Northeast",
    },
    prefix: "hahFinal",
    script: "Arabic",
  },
  {
    aliases: [
      [
        "the initial Arabic ج (jeem) and خ (khah)",
        "Southwest SouthwestHalf Northeast NortheastHalf",
      ],
    ],
    orientations: {
      "04x04y4000a5000a500080":
        "SouthwestQuarter SouthwestThreeQuarter NortheastQuarter NortheastThreeQuarter",
      "04x04y0040069069008000":
        "SoutheastQuarter SoutheastThreeQuarter NorthwestQuarter NorthwestThreeQuarter",
      "05x03y250000a50000a10":
        "Southeast SoutheastHalf Northwest NorthwestHalf",
      "05x03y006100690029000":
        "Southwest SouthwestHalf Northeast NortheastHalf",
    },
    prefix: "hahInitial",
    script: "Arabic",
  },
  {
    aliases: [
      ["the isolated Arabic ج (jeem) and خ (khah)", "Southwest NortheastHalf"],
    ],
    orientations: {
      "04x03y4040a5c00a90": "SouthwestThreeQuarter NortheastQuarter",
      "04x03y4040c690a900": "SoutheastQuarter NorthwestThreeQuarter",
      "04x03y6310a5000a10": "SoutheastHalf Northwest",
      "04x03y6500ca508080": "SouthwestQuarter NortheastThreeQuarter",
      "04x03y25000a502390": "Southeast NorthwestHalf",
      "04x03y065069c08080": "SoutheastThreeQuarter NorthwestQuarter",
      "04x03y06106900a310": "Southwest NortheastHalf",
      "04x03y235006902900": "SouthwestHalf Northeast",
    },
    prefix: "hahIsolated",
    script: "Arabic",
  },
  {
    aliases: [
      ["the medial Arabic ج (jeem) and خ (khah)", "Southwest NortheastHalf"],
    ],
    orientations: {
      "04x04y4000a5400ad00080": "SouthwestThreeQuarter NortheastQuarter",
      "04x04y4000e5008a500080": "SouthwestQuarter NortheastThreeQuarter",
      "04x04y004006d069808000": "SoutheastThreeQuarter NorthwestQuarter",
      "04x04y00404690e9008000": "SoutheastQuarter NorthwestThreeQuarter",
      "05x03y250000a50002b10": "Southeast NorthwestHalf",
      "05x03y271000a50000a10": "SoutheastHalf Northwest",
      "05x03y00610069002b100": "Southwest NortheastHalf",
      "05x03y027100690029000": "SouthwestHalf Northeast",
    },
    prefix: "hahMedial",
    script: "Arabic",
  },
  {
    aliases: [
      [
        "the final Arabic ة (teh marbuta)",
        "SoutheastHalf Southwest NortheastHalf Northwest",
      ],
    ],
    orientations: {
      "04x03y04006b50a390":
        "SoutheastQuarter SouthwestThreeQuarter NortheastQuarter NorthwestThreeQuarter",
      "04x03y6350a7900800":
        "SoutheastThreeQuarter SouthwestQuarter NortheastThreeQuarter NorthwestQuarter",
      "04x03y6500ce10a900": "SoutheastHalf Southwest NortheastHalf Northwest",
      "04x03y06502dc00a90": "Southeast SouthwestHalf Northeast NorthwestHalf",
    },
    prefix: "hehFinal",
    script: "Arabic",
  },
  {
    aliases: [],
    orientations: {
      "04x03y4000e750ab90": "SouthwestQuarter NortheastThreeQuarter",
      "04x03y004067d0ab90": "SoutheastThreeQuarter NorthwestQuarter",
      "04x03y06500ed02b90": "Southwest NortheastHalf",
      "04x03y6500ed00ab10": "Southeast NorthwestHalf",
      "04x03y6710ed00a900": "SouthwestHalf Northeast",
      "04x03y6750abd00080": "SouthwestThreeQuarter NortheastQuarter",
      "04x03y6750eb908000": "SoutheastQuarter NorthwestThreeQuarter",
      "04x03y27500ed00a90": "SoutheastHalf Northwest",
    },
    prefix: "hehInitial",
    script: "Arabic",
  },
  {
    aliases: [],
    orientations: {
      "04x04y04006f50af900800":
        "SoutheastQuarter SoutheastThreeQuarter SouthwestQuarter SouthwestThreeQuarter NortheastQuarter NortheastThreeQuarter NorthwestQuarter NorthwestThreeQuarter",
      "05x03y065002ff100a900":
        "Southeast SoutheastHalf Southwest SouthwestHalf Northeast NortheastHalf Northwest NorthwestHalf",
    },
    prefix: "hehMedial",
    script: "Arabic",
  },
  {
    aliases: [],
    orientations: {
      "04x04y4000e100c000a310": "SoutheastQuarter NorthwestThreeQuarter",
      "04x04y004002d000c02390": "SouthwestThreeQuarter NortheastQuarter",
      "04x04y6310c000e1008000": "SouthwestQuarter NortheastThreeQuarter",
      "04x04y235000c002d00080": "SoutheastThreeQuarter NorthwestQuarter",
      "05x03y40000c0400a3b10": "Southwest NortheastHalf",
      "05x03y00040040c02b390": "Southeast NorthwestHalf",
      "05x03y63710c080080000": "SoutheastHalf Northwest",
      "05x03y27350080c000080": "SouthwestHalf Northeast",
    },
    prefix: "kafFinal",
    script: "Arabic",
  },
  {
    aliases: [],
    orientations: {
      "03x04y0400c04c0a90": "SouthwestQuarter NortheastThreeQuarter",
      "03x04y400c00c40a90": "SoutheastThreeQuarter NorthwestQuarter",
      "03x04y650c80c00800": "SouthwestThreeQuarter NortheastQuarter",
      "03x04y6508c00c0080": "SoutheastQuarter NorthwestThreeQuarter",
      "05x02y61000a3310": "SouthwestHalf Northeast",
      "05x02y63310a1000": "Southeast NorthwestHalf",
      "05x02y0025023390": "SoutheastHalf Northwest",
      "05x02y2335000290": "Southwest NortheastHalf",
    },
    prefix: "kafInitial",
    script: "Arabic",
  },
  {
    aliases: [],
    orientations: {
      "04x03y4000c040a390": "Southwest NortheastHalf",
      "04x03y004040c0a390": "Southeast NorthwestHalf",
      "04x03y6100c000a310": "SoutheastQuarter NorthwestThreeQuarter",
      "04x03y6310c000a100": "SouthwestQuarter NortheastThreeQuarter",
      "04x03y6350c0808000": "SoutheastHalf Northwest",
      "04x03y025000c02390": "SouthwestThreeQuarter NortheastQuarter",
      "04x03y235000c00290": "SoutheastThreeQuarter NorthwestQuarter",
      "04x03y635080c00080": "SouthwestHalf Northeast",
    },
    prefix: "kafIsolated",
    script: "Arabic",
  },
  {
    aliases: [],
    orientations: {
      "03x05y0400c04c0e90800": "SouthwestQuarter NortheastThreeQuarter",
      "03x05y400c00c40ad0080": "SoutheastThreeQuarter NorthwestQuarter",
      "03x05y400e508c00c0080": "SoutheastQuarter NorthwestThreeQuarter",
      "03x05y0406d0c80c00800": "SouthwestThreeQuarter NortheastQuarter",
      "06x02y0633102b1000": "Southeast NorthwestHalf",
      "06x02y2710000a3310": "SouthwestHalf Northeast",
      "06x02y233500002b10": "Southwest NortheastHalf",
      "06x02y002710233900": "SoutheastHalf Northwest",
    },
    prefix: "kafMedial",
    script: "Arabic",
  },
  {
    aliases: [],
    orientations: {
      "05x04y0040000c0040c00a3b10": "Southwest NortheastHalf",
      "05x04y040000c0000c0402b390": "Southeast NorthwestHalf",
      "05x04y40000e3310c0000a1000": "SoutheastQuarter NorthwestThreeQuarter",
      "05x04y00040233d0000c000290": "SouthwestThreeQuarter NortheastQuarter",
      "05x04y61000c0000e331080000": "SouthwestQuarter NortheastThreeQuarter",
      "05x04y00250000c0233d000080": "SoutheastThreeQuarter NorthwestQuarter",
      "05x04y273500c0800c00008000": "SouthwestHalf Northeast",
      "05x04y6371080c0000c0000800": "SoutheastHalf Northwest",
    },
    prefix: "lamFinal",
    script: "Arabic",
  },
  {
    aliases: [],
    orientations: {
      "03x04y0400c00c0290": "Southwest NortheastHalf",
      "03x04y400c00c00a10": "Southeast NorthwestHalf",
      "03x04y610c00c00800": "SouthwestHalf Northeast",
      "03x04y2500c00c0080": "SoutheastHalf Northwest",
      "05x02y40000a3310": "SouthwestQuarter NortheastThreeQuarter",
      "05x02y0004023390": "SoutheastThreeQuarter NorthwestQuarter",
      "05x02y2335000080": "SouthwestThreeQuarter NortheastQuarter",
      "05x02y6331080000": "SoutheastQuarter NorthwestThreeQuarter",
    },
    prefix: "lamInitial",
    script: "Arabic",
  },
  {
    aliases: [],
    orientations: {
      "04x04y004000c040c0a390": "Southwest NortheastHalf",
      "04x04y4000c000c040a390": "Southeast NorthwestHalf",
      "04x04y6350c080c0008000": "SouthwestHalf Northeast",
      "04x04y635080c000c00080": "SoutheastHalf Northwest",
      "05x03y61000c0000a3310": "SouthwestQuarter NortheastThreeQuarter",
      "05x03y63310c0000a1000": "SoutheastQuarter NorthwestThreeQuarter",
      "05x03y00250000c023390": "SoutheastThreeQuarter NorthwestQuarter",
      "05x03y23350000c000290": "SouthwestThreeQuarter NortheastQuarter",
    },
    prefix: "lamIsolated",
    script: "Arabic",
  },
  {
    aliases: [],
    orientations: {
      "04x04y04000c000c002b10":
        "Southeast Southwest NortheastHalf NorthwestHalf",
      "04x04y27100c000c000800":
        "SoutheastHalf SouthwestHalf Northeast Northwest",
      "05x03y40000e331080000":
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
      "05x03y00040233d000080":
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
    },
    prefix: "lamMedial",
    script: "Arabic",
  },
];
