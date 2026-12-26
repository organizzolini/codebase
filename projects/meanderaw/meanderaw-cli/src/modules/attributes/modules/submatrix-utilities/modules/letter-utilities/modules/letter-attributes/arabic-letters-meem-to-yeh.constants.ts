import type { LetterFacts } from "../../letter.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The positional forms of the Arabic letters meem to yeh. */
export const ARABIC_LETTERS_MEEM_TO_YEH = [
  // The isolated meem is an alias of the Greek rho.
  {
    glyph: "م (final Arabic meem)",
    prefix: "meemFinal",
    shape:
      "a unit loop whose northeast corner joins east, with a two-unit tail hanging from its southwest corner",
    template: ["671", "e9.", "c..", "8.."],
  },
  {
    glyph: "م (initial Arabic meem)",
    prefix: "meemInitial",
    shape:
      "a unit loop hanging below a joining stroke that runs west from its northwest corner",
    template: ["275", ".a9"],
  },
  {
    glyph: "م (medial Arabic meem)",
    prefix: "meemMedial",
    shape:
      "a unit loop hanging below a three-unit baseline that joins east and west",
    template: ["2771", ".a9."],
  },
  {
    aliases: { Southwest: "the final Arabic ن (noon)" },
    glyph: "ں (final Arabic dotless noon)",
    prefix: "noonFinal",
    shape:
      "a two-unit deep bowl with a two-unit tip rising at its west end, whose east side rises to a unit joining stroke",
    template: ["4.61", "c.c.", "a39."],
  },
  {
    aliases: { Southwest: "the isolated Arabic ن (noon)" },
    glyph: "ں (isolated Arabic dotless noon)",
    prefix: "noonIsolated",
    shape: "a bowl two units wide and two units deep, open to the north",
    template: ["4.4", "c.c", "a39"],
  },
  {
    aliases: { Southwest: "the final Arabic ق (qaf)" },
    glyph: "ٯ (final Arabic dotless qaf)",
    prefix: "qafFinal",
    shape:
      "a unit loop whose east corner joins east, set on a two-unit bowl below it with a unit tip rising at its west end",
    template: ["..65.", "4.eb1", "a39.."],
  },
  {
    aliases: { Southwest: "the isolated Arabic ق (qaf)" },
    glyph: "ٯ (isolated Arabic dotless qaf)",
    prefix: "qafIsolated",
    shape:
      "a unit loop whose southwest corner drops into a two-unit bowl with a unit tip rising at its west end",
    template: ["..65", "4.e9", "a39."],
  },
  {
    aliases: { Southwest: "the final Arabic ز (zain)" },
    glyph: "ر (final Arabic reh)",
    prefix: "rehFinal",
    shape:
      "a unit joining stroke running east from a one-step staircase that falls west to a unit tail, its curve drawn as an orthogonal zig-zag",
    template: [".61", "69.", "8.."],
  },
  {
    aliases: { Southwest: "the isolated Arabic ز (zain)" },
    glyph: "ر (isolated Arabic reh)",
    prefix: "rehIsolated",
    shape:
      "a unit stroke dropping into a one-step staircase that falls west to a unit tail, its curve drawn as an orthogonal zig-zag",
    template: [".4", "69", "8."],
  },
  {
    aliases: { Southwest: "the final Arabic ض (dad)" },
    glyph: "ص (final Arabic sad)",
    prefix: "sadFinal",
    shape:
      "a unit loop east of a unit tooth on a four-unit baseline that joins east and whose west end drops into a two-unit bowl with a unit tip rising at its west end",
    template: ["...465.", "4.6bbb1", "a39...."],
  },
  {
    aliases: { Southwest: "the initial Arabic ض (dad)" },
    glyph: "ص (initial Arabic sad)",
    prefix: "sadInitial",
    shape:
      "a unit loop east of a unit tooth on a three-unit baseline whose west end joins west",
    template: [".465", "2bb9"],
  },
  {
    aliases: { Southwest: "the isolated Arabic ض (dad)" },
    glyph: "ص (isolated Arabic sad)",
    prefix: "sadIsolated",
    shape:
      "a unit loop with a unit tooth west of it on a three-unit baseline whose west end drops into a two-unit bowl with a unit tip rising at its west end",
    template: ["...465", "4.6bb9", "a39..."],
  },
  {
    aliases: { Southwest: "the medial Arabic ض (dad)" },
    glyph: "ص (medial Arabic sad)",
    prefix: "sadMedial",
    shape:
      "a unit loop east of a unit tooth on a four-unit baseline that joins east and west",
    template: [".465.", "2bbb1"],
  },
  {
    aliases: { Southwest: "the final Arabic ش (sheen)" },
    glyph: "س (final Arabic seen)",
    prefix: "seenFinal",
    shape:
      "three unit teeth on a four-unit baseline that joins east and whose west end drops into a two-unit bowl with a unit tip rising at its west end",
    template: ["...444.", "4.6bbb1", "a39...."],
  },
  {
    aliases: { Southwest: "the initial Arabic ش (sheen)" },
    glyph: "س (initial Arabic seen)",
    prefix: "seenInitial",
    shape:
      "three unit teeth on a three-unit baseline whose west end joins west",
    template: [".444", "2bb9"],
  },
  {
    aliases: { Southwest: "the isolated Arabic ش (sheen)" },
    glyph: "س (isolated Arabic seen)",
    prefix: "seenIsolated",
    shape:
      "three unit teeth on a three-unit baseline whose west end drops into a two-unit bowl with a unit tip rising at its west end",
    template: ["...444", "4.6bb9", "a39..."],
  },
  {
    aliases: { Southwest: "the medial Arabic ش (sheen)" },
    glyph: "س (medial Arabic seen)",
    prefix: "seenMedial",
    shape: "three unit teeth on a four-unit baseline that joins east and west",
    template: [".444.", "2bbb1"],
  },
  {
    aliases: { Southwest: "the final Arabic ظ (zah)" },
    glyph: "ط (final Arabic tah)",
    prefix: "tahFinal",
    shape:
      "a unit stem rising from the west side of a unit loop whose east corner joins east",
    template: ["4..", "e5.", "ab1"],
  },
  {
    aliases: { Southwest: "the initial Arabic ظ (zah)" },
    glyph: "ط (initial Arabic tah)",
    prefix: "tahInitial",
    shape:
      "a unit stem rising from the west side of a unit loop whose west corner joins west",
    template: [".4.", ".e5", "2b9"],
  },
  {
    aliases: { Southwest: "the isolated Arabic ظ (zah)" },
    glyph: "ط (isolated Arabic tah)",
    prefix: "tahIsolated",
    shape: "a unit loop with a unit stem rising from its northwest corner",
    template: ["4.", "e5", "a9"],
  },
  {
    aliases: { Southwest: "the medial Arabic ظ (zah)" },
    glyph: "ط (medial Arabic tah)",
    prefix: "tahMedial",
    shape:
      "a unit stem rising from the west side of a unit loop on a three-unit baseline that joins east and west",
    template: [".4..", ".e5.", "2bb1"],
  },
  {
    aliases: { Southwest: "the final Arabic ؤ (waw with hamza above)" },
    glyph: "و (final Arabic waw)",
    prefix: "wawFinal",
    shape:
      "a unit loop whose southeast corner joins east, dropping into a one-step staircase that falls west to a unit tail, its curve drawn as an orthogonal zig-zag",
    template: ["65.", "af1", "69.", "8.."],
  },
  {
    aliases: { Southwest: "the isolated Arabic ؤ (waw with hamza above)" },
    glyph: "و (isolated Arabic waw)",
    prefix: "wawIsolated",
    shape:
      "a unit loop whose southeast corner drops into a one-step staircase that falls west to a unit tail, its curve drawn as an orthogonal zig-zag",
    template: ["65", "ad", "69", "8."],
  },
  {
    aliases: {
      Southwest: "the final Arabic ي (yeh) and ئ (yeh with hamza above)",
    },
    glyph: "ى (final Arabic alef maksura, the dotless yeh)",
    prefix: "yehFinal",
    shape:
      "a two-unit joining stroke running east from a reversed hook over a three-unit bowl with a unit tip rising at its west end",
    template: ["..631", "4.a5.", "a339."],
  },
  {
    aliases: {
      Southwest: "the isolated Arabic ي (yeh) and ئ (yeh with hamza above)",
    },
    glyph: "ى (isolated Arabic alef maksura, the dotless yeh)",
    prefix: "yehIsolated",
    shape:
      "a unit head stroke running east from a stroke that doubles back from the east, dropping into a three-unit bowl with a unit tip rising at its west end",
    template: ["..61", "4.a5", "a339"],
  },
] as const satisfies readonly LetterFacts[];
