import type { LetterFixture } from "./letter-fixture";

// 🔑 Public Constants

/** Drawn fixtures of the Arabic forms meem to yeh. */
export const ARABIC_FIXTURES_MEEM_TO_YEH: readonly LetterFixture[] = [
  {
    aliases: [],
    orientations: {
      "04x04y004000c006d02b90": "SouthwestHalf Northeast",
      "04x04y4000c000e500ab10": "SoutheastHalf Northwest",
      "04x04y6710e900c0008000": "Southwest NortheastHalf",
      "04x04y27500ad000c00080": "Southeast NorthwestHalf",
      "05x03y40000e5000ab310": "SouthwestThreeQuarter NortheastQuarter",
      "05x03y00040006d023b90": "SoutheastQuarter NorthwestThreeQuarter",
      "05x03y67310e900080000": "SoutheastThreeQuarter NorthwestQuarter",
      "05x03y2375000ad000080": "SouthwestQuarter NortheastThreeQuarter",
    },
    prefix: "meemFinal",
    script: "Arabic",
  },
  {
    aliases: [],
    orientations: {
      "03x03y400e50a90": "SoutheastThreeQuarter NorthwestQuarter",
      "03x03y0406d0a90": "SouthwestQuarter NortheastThreeQuarter",
      "03x03y650ad0080": "SoutheastQuarter NorthwestThreeQuarter",
      "03x03y650e90800": "SouthwestThreeQuarter NortheastQuarter",
      "04x02y6500ab10": "SouthwestHalf Northeast",
      "04x02y06502b90": "SoutheastHalf Northwest",
      "04x02y6710a900": "Southeast NorthwestHalf",
      "04x02y27500a90": "Southwest NortheastHalf",
    },
    prefix: "meemInitial",
    script: "Arabic",
  },
  {
    aliases: [],
    orientations: {
      "03x04y400e50e90800":
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
      "03x04y0406d0ad0080":
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
      "05x02y065002bb10": "SoutheastHalf SouthwestHalf Northeast Northwest",
      "05x02y277100a900": "Southeast Southwest NortheastHalf NorthwestHalf",
    },
    prefix: "meemMedial",
    script: "Arabic",
  },
  {
    aliases: [["the final Arabic ن (noon)", "Southwest NortheastHalf"]],
    orientations: {
      "04x04y4000a35000c02390": "SouthwestThreeQuarter NortheastQuarter",
      "04x04y6310c000a3500080": "SouthwestQuarter NortheastThreeQuarter",
      "04x04y235000c063908000": "SoutheastThreeQuarter NorthwestQuarter",
      "04x04y00406390c000a310": "SoutheastQuarter NorthwestThreeQuarter",
      "05x03y40610c0c00a3900": "Southwest NortheastHalf",
      "05x03y063500c0c029080": "SouthwestHalf Northeast",
      "05x03y63500c0c0080a10": "SoutheastHalf Northwest",
      "05x03y250400c0c00a390": "Southeast NorthwestHalf",
    },
    prefix: "noonFinal",
    script: "Arabic",
  },
  {
    aliases: [
      [
        "the isolated Arabic ن (noon)",
        "Southeast Southwest NortheastHalf NorthwestHalf",
      ],
    ],
    orientations: {
      "04x03y4040c0c0a390": "Southeast Southwest NortheastHalf NorthwestHalf",
      "04x03y6310c000a310":
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
      "04x03y6350c0c08080": "SoutheastHalf SouthwestHalf Northeast Northwest",
      "04x03y235000c02390":
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
    },
    prefix: "noonIsolated",
    script: "Arabic",
  },
  {
    aliases: [["the final Arabic ق (qaf)", "Southwest NortheastHalf"]],
    orientations: {
      "04x05y04000e506b90c000a100": "SoutheastQuarter NorthwestThreeQuarter",
      "04x05y04006d00ab5000c00290": "SouthwestThreeQuarter NortheastQuarter",
      "04x05y6100c000a7500e900800": "SouthwestQuarter NortheastThreeQuarter",
      "04x05y025000c06790ad000800": "SoutheastThreeQuarter NorthwestQuarter",
      "06x03y00635027d0800a9000": "SouthwestHalf Northeast",
      "06x03y0650002bd04000a390": "Southeast NorthwestHalf",
      "06x03y00650040eb10a39000": "Southwest NortheastHalf",
      "06x03y63500080e71000a900": "SoutheastHalf Northwest",
    },
    prefix: "qafFinal",
    script: "Arabic",
  },
  {
    aliases: [["the isolated Arabic ق (qaf)", "Southwest NortheastHalf"]],
    orientations: {
      "04x04y6100c000a7500a90": "SouthwestQuarter NortheastThreeQuarter",
      "04x04y6500ab5000c00290": "SouthwestThreeQuarter NortheastQuarter",
      "04x04y06506b90c000a100": "SoutheastQuarter NorthwestThreeQuarter",
      "04x04y025000c06790a900": "SoutheastThreeQuarter NorthwestQuarter",
      "05x03y063506d080a9000": "SouthwestHalf Northeast",
      "05x03y65000ad0400a390": "Southeast NorthwestHalf",
      "05x03y0065040e90a3900": "Southwest NortheastHalf",
      "05x03y6350080e5000a90": "SoutheastHalf Northwest",
    },
    prefix: "qafIsolated",
    script: "Arabic",
  },
  {
    aliases: [
      [
        "the final Arabic ز (zain)",
        "SoutheastThreeQuarter Southwest NortheastHalf NorthwestQuarter",
      ],
    ],
    orientations: {
      "04x03y4000a5000a10":
        "SoutheastHalf SouthwestThreeQuarter NortheastQuarter Northwest",
      "04x03y25000a500080":
        "Southeast SouthwestQuarter NortheastThreeQuarter NorthwestHalf",
      "04x03y004006902900":
        "SoutheastQuarter SouthwestHalf Northeast NorthwestThreeQuarter",
      "04x03y061069008000":
        "SoutheastThreeQuarter Southwest NortheastHalf NorthwestQuarter",
    },
    prefix: "rehFinal",
    script: "Arabic",
  },
  {
    aliases: [
      [
        "the isolated Arabic ز (zain)",
        "Southwest SouthwestHalf Northeast NortheastHalf",
      ],
    ],
    orientations: {
      "03x03y400a50080": "Southeast SoutheastHalf Northwest NorthwestHalf",
      "03x03y040690800": "Southwest SouthwestHalf Northeast NortheastHalf",
      "04x02y25000a10":
        "SouthwestQuarter SouthwestThreeQuarter NortheastQuarter NortheastThreeQuarter",
      "04x02y06102900":
        "SoutheastQuarter SoutheastThreeQuarter NorthwestQuarter NorthwestThreeQuarter",
    },
    prefix: "rehIsolated",
    script: "Arabic",
  },
  {
    aliases: [["the final Arabic ض (dad)", "Southwest NortheastHalf"]],
    orientations: {
      "04x07y04000e500e900e106900c000a100":
        "SoutheastQuarter NorthwestThreeQuarter",
      "04x07y04006d00ad002d000a5000c00290":
        "SouthwestThreeQuarter NortheastQuarter",
      "04x07y6100c000a5000e100e500e900800":
        "SouthwestQuarter NortheastThreeQuarter",
      "04x07y025000c006902d006d00ad000800":
        "SoutheastThreeQuarter NorthwestQuarter",
      "08x03y00046500406bbb10a3900000": "Southwest NortheastHalf",
      "08x03y065400002bbb50400000a390": "Southeast NorthwestHalf",
      "08x03y6350000080a777100008a900": "SoutheastHalf Northwest",
      "08x03y00006350277790800a980000": "SouthwestHalf Northeast",
    },
    prefix: "sadFinal",
    script: "Arabic",
  },
  {
    aliases: [["the initial Arabic ض (dad)", "Southwest NortheastHalf"]],
    orientations: {
      "03x04y400e10e50a90": "SouthwestQuarter NortheastThreeQuarter",
      "03x04y0402d06d0a90": "SoutheastThreeQuarter NorthwestQuarter",
      "03x04y650ad02d0080": "SouthwestThreeQuarter NortheastQuarter",
      "03x04y650e90e10800": "SoutheastQuarter NorthwestThreeQuarter",
      "05x02y046502bb90": "Southwest NortheastHalf",
      "05x02y65400abb10": "Southeast NorthwestHalf",
      "05x02y67710a9800": "SouthwestHalf Northeast",
      "05x02y2775008a90": "SoutheastHalf Northwest",
    },
    prefix: "sadInitial",
    script: "Arabic",
  },
  {
    aliases: [["the isolated Arabic ض (dad)", "Southwest NortheastHalf"]],
    orientations: {
      "04x06y6100c000a5000e100e500a90":
        "SouthwestQuarter NortheastThreeQuarter",
      "04x06y06500e900e106900c000a100":
        "SoutheastQuarter NorthwestThreeQuarter",
      "04x06y6500ad002d000a5000c00290":
        "SouthwestThreeQuarter NortheastQuarter",
      "04x06y025000c006902d006d00a900":
        "SoutheastThreeQuarter NorthwestQuarter",
      "07x03y0004650406bb90a390000": "Southwest NortheastHalf",
      "07x03y6540000abb5040000a390": "Southeast NorthwestHalf",
      "07x03y635000080a77500008a90": "SoutheastHalf Northwest",
      "07x03y00063506779080a980000": "SouthwestHalf Northeast",
    },
    prefix: "sadIsolated",
    script: "Arabic",
  },
  {
    aliases: [["the medial Arabic ض (dad)", "Southwest NortheastHalf"]],
    orientations: {
      "03x05y400e10e50e90800": "SouthwestQuarter NortheastThreeQuarter",
      "03x05y400e50e90e10800": "SoutheastQuarter NorthwestThreeQuarter",
      "03x05y0402d06d0ad0080": "SoutheastThreeQuarter NorthwestQuarter",
      "03x05y0406d0ad02d0080": "SouthwestThreeQuarter NortheastQuarter",
      "06x02y0465002bbb10": "Southwest NortheastHalf",
      "06x02y0654002bbb10": "Southeast NorthwestHalf",
      "06x02y2777100a9800": "SouthwestHalf Northeast",
      "06x02y27771008a900": "SoutheastHalf Northwest",
    },
    prefix: "sadMedial",
    script: "Arabic",
  },
  {
    aliases: [["the final Arabic ش (sheen)", "Southwest NortheastHalf"]],
    orientations: {
      "04x07y04000e100e100e106900c000a100":
        "SoutheastQuarter NorthwestThreeQuarter",
      "04x07y04002d002d002d000a5000c00290":
        "SouthwestThreeQuarter NortheastQuarter",
      "04x07y6100c000a5000e100e100e100800":
        "SouthwestQuarter NortheastThreeQuarter",
      "04x07y025000c006902d002d002d000800":
        "SoutheastThreeQuarter NorthwestQuarter",
      "08x03y044400002bbb50400000a390": "Southeast NorthwestHalf",
      "08x03y00044400406bbb10a3900000": "Southwest NortheastHalf",
      "08x03y6350000080a7771000088800": "SoutheastHalf Northwest",
      "08x03y000063502777908008880000": "SouthwestHalf Northeast",
    },
    prefix: "seenFinal",
    script: "Arabic",
  },
  {
    aliases: [["the initial Arabic ش (sheen)", "Southwest NortheastHalf"]],
    orientations: {
      "03x04y400e10e10a10": "SouthwestQuarter NortheastThreeQuarter",
      "03x04y0402d02d0290": "SoutheastThreeQuarter NorthwestQuarter",
      "03x04y610e10e10800": "SoutheastQuarter NorthwestThreeQuarter",
      "03x04y2502d02d0080": "SouthwestThreeQuarter NortheastQuarter",
      "05x02y44400abb10": "Southeast NorthwestHalf",
      "05x02y044402bb90": "Southwest NortheastHalf",
      "05x02y2775008880": "SoutheastHalf Northwest",
      "05x02y6771088800": "SouthwestHalf Northeast",
    },
    prefix: "seenInitial",
    script: "Arabic",
  },
  {
    aliases: [["the isolated Arabic ش (sheen)", "Southwest NortheastHalf"]],
    orientations: {
      "04x06y06100e100e106900c000a100":
        "SoutheastQuarter NorthwestThreeQuarter",
      "04x06y6100c000a5000e100e100a10":
        "SouthwestQuarter NortheastThreeQuarter",
      "04x06y025000c006902d002d002900":
        "SoutheastThreeQuarter NorthwestQuarter",
      "04x06y25002d002d000a5000c00290":
        "SouthwestThreeQuarter NortheastQuarter",
      "07x03y4440000abb5040000a390": "Southeast NorthwestHalf",
      "07x03y0004440406bb90a390000": "Southwest NortheastHalf",
      "07x03y635000080a77500008880": "SoutheastHalf Northwest",
      "07x03y000635067790808880000": "SouthwestHalf Northeast",
    },
    prefix: "seenIsolated",
    script: "Arabic",
  },
  {
    aliases: [
      [
        "the medial Arabic ش (sheen)",
        "Southeast Southwest NortheastHalf NorthwestHalf",
      ],
    ],
    orientations: {
      "03x05y400e10e10e10800":
        "SoutheastQuarter SouthwestQuarter NortheastThreeQuarter NorthwestThreeQuarter",
      "03x05y0402d02d02d0080":
        "SoutheastThreeQuarter SouthwestThreeQuarter NortheastQuarter NorthwestQuarter",
      "06x02y0444002bbb10": "Southeast Southwest NortheastHalf NorthwestHalf",
      "06x02y277710088800": "SoutheastHalf SouthwestHalf Northeast Northwest",
    },
    prefix: "seenMedial",
    script: "Arabic",
  },
  {
    aliases: [
      [
        "the final Arabic ظ (zah)",
        "SoutheastQuarter Southwest NortheastHalf NorthwestThreeQuarter",
      ],
    ],
    orientations: {
      "04x03y4000e500ab10":
        "SoutheastQuarter Southwest NortheastHalf NorthwestThreeQuarter",
      "04x03y004006d02b90":
        "Southeast SouthwestThreeQuarter NortheastQuarter NorthwestHalf",
      "04x03y6710e9008000":
        "SoutheastHalf SouthwestQuarter NortheastThreeQuarter Northwest",
      "04x03y27500ad00080":
        "SoutheastThreeQuarter SouthwestHalf Northeast NorthwestQuarter",
    },
    prefix: "tahFinal",
    script: "Arabic",
  },
  {
    aliases: [["the initial Arabic ظ (zah)", "Southwest NortheastHalf"]],
    orientations: {
      "04x03y04000e502b90": "Southwest NortheastHalf",
      "04x03y4000e710a900": "SouthwestQuarter NortheastThreeQuarter",
      "04x03y04006d00ab10": "Southeast NorthwestHalf",
      "04x03y004027d00a90": "SoutheastThreeQuarter NorthwestQuarter",
      "04x03y6500eb108000": "SoutheastQuarter NorthwestThreeQuarter",
      "04x03y06502bd00080": "SouthwestThreeQuarter NortheastQuarter",
      "04x03y6710ad000800": "SouthwestHalf Northeast",
      "04x03y27500e900800": "SoutheastHalf Northwest",
    },
    prefix: "tahInitial",
    script: "Arabic",
  },
  {
    aliases: [["the isolated Arabic ظ (zah)", "Southwest NortheastHalf"]],
    orientations: {
      "03x03y400e50a90": "Southwest NortheastHalf",
      "03x03y0406d0a90": "Southeast NorthwestHalf",
      "03x03y650ad0080": "SouthwestHalf Northeast",
      "03x03y650e90800": "SoutheastHalf Northwest",
      "04x02y6500ab10": "SoutheastQuarter NorthwestThreeQuarter",
      "04x02y06502b90": "SouthwestThreeQuarter NortheastQuarter",
      "04x02y6710a900": "SouthwestQuarter NortheastThreeQuarter",
      "04x02y27500a90": "SoutheastThreeQuarter NorthwestQuarter",
    },
    prefix: "tahIsolated",
    script: "Arabic",
  },
  {
    aliases: [["the medial Arabic ظ (zah)", "Southwest NortheastHalf"]],
    orientations: {
      "04x04y4000e500eb108000": "SoutheastQuarter NorthwestThreeQuarter",
      "04x04y4000e710e9008000": "SouthwestQuarter NortheastThreeQuarter",
      "04x04y004006d02bd00080": "SouthwestThreeQuarter NortheastQuarter",
      "04x04y004027d00ad00080": "SoutheastThreeQuarter NorthwestQuarter",
      "05x03y040000e5002bb10": "Southwest NortheastHalf",
      "05x03y0040006d002bb10": "Southeast NorthwestHalf",
      "05x03y277100ad0000800": "SouthwestHalf Northeast",
      "05x03y277100e90008000": "SoutheastHalf Northwest",
    },
    prefix: "tahMedial",
    script: "Arabic",
  },
  {
    aliases: [
      ["the final Arabic ؤ (waw with hamza above)", "Southwest NortheastHalf"],
    ],
    orientations: {
      "04x04y4000a5006f10a900": "SoutheastHalf Northwest",
      "04x04y6500af1069008000": "Southwest NortheastHalf",
      "04x04y06502f900a500080": "Southeast NorthwestHalf",
      "04x04y004006902f500a90": "SouthwestHalf Northeast",
      "05x03y0040006f5029a90": "SoutheastQuarter NorthwestThreeQuarter",
      "05x03y040006f500a9a10": "SouthwestThreeQuarter NortheastQuarter",
      "05x03y65610af90008000": "SoutheastThreeQuarter NorthwestQuarter",
      "05x03y256500af9000800": "SouthwestQuarter NortheastThreeQuarter",
    },
    prefix: "wawFinal",
    script: "Arabic",
  },
  {
    aliases: [
      [
        "the isolated Arabic ؤ (waw with hamza above)",
        "Southwest NortheastHalf",
      ],
    ],
    orientations: {
      "03x04y400a506d0a90": "SoutheastHalf Northwest",
      "03x04y650ad0690800": "Southwest NortheastHalf",
      "03x04y650e90a50080": "Southeast NorthwestHalf",
      "03x04y040690e50a90": "SouthwestHalf Northeast",
      "05x02y65610ab900": "SoutheastThreeQuarter NorthwestQuarter",
      "05x02y67500a9a10": "SouthwestThreeQuarter NortheastQuarter",
      "05x02y256500ab90": "SouthwestQuarter NortheastThreeQuarter",
      "05x02y0675029a90": "SoutheastQuarter NorthwestThreeQuarter",
    },
    prefix: "wawIsolated",
    script: "Arabic",
  },
  {
    aliases: [
      [
        "the final Arabic ي (yeh) and ئ (yeh with hamza above)",
        "Southwest NortheastHalf",
      ],
    ],
    orientations: {
      "04x05y4000c650a9c000c00290": "SouthwestThreeQuarter NortheastQuarter",
      "04x05y004065c0ca90c000a100": "SoutheastQuarter NorthwestThreeQuarter",
      "04x05y6100c000c650a9c00080": "SouthwestQuarter NortheastThreeQuarter",
      "04x05y025000c065c0ca908000": "SoutheastThreeQuarter NorthwestQuarter",
      "06x03y00631040a500a33900": "Southwest NortheastHalf",
      "06x03y0633500a5080239000": "SouthwestHalf Northeast",
      "06x03y2350000690400a3390": "Southeast NorthwestHalf",
      "06x03y63350080690000a310": "SoutheastHalf Northwest",
    },
    prefix: "yehFinal",
    script: "Arabic",
  },
  {
    aliases: [
      [
        "the isolated Arabic ي (yeh) and ئ (yeh with hamza above)",
        "Southwest NortheastHalf",
      ],
    ],
    orientations: {
      "04x04y4650a9c000c00290": "SouthwestThreeQuarter NortheastQuarter",
      "04x04y6100c000c650a980": "SouthwestQuarter NortheastThreeQuarter",
      "04x04y6540ca90c000a100": "SoutheastQuarter NorthwestThreeQuarter",
      "04x04y025000c065c08a90": "SoutheastThreeQuarter NorthwestQuarter",
      "05x03y0061040a50a3390": "Southwest NortheastHalf",
      "05x03y63350a508029000": "SouthwestHalf Northeast",
      "05x03y2500069040a3390": "Southeast NorthwestHalf",
      "05x03y633508069000a10": "SoutheastHalf Northwest",
    },
    prefix: "yehIsolated",
    script: "Arabic",
  },
];
