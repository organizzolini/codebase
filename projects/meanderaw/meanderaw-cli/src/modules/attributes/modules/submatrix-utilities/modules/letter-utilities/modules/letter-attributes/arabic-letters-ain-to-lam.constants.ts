import type { LetterFacts } from "../../letter.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The positional forms of the Arabic letters ain to lam. */
export const ARABIC_LETTERS_AIN_TO_LAM = [
  // The isolated alef is an alias of the Latin I, and the isolated heh of the Latin O.
  {
    aliases: { Southwest: "the final Arabic غ (ghain)" },
    glyph: "ع (final Arabic ain)",
    prefix: "ainFinal",
    shape:
      "a unit loop whose east corner joins east, dropping west into a unit stroke and a two-unit base stroke running east",
    template: [".65.", "6bb1", "a31."],
  },
  {
    aliases: { Southwest: "the initial Arabic غ (ghain)" },
    glyph: "ع (initial Arabic ain)",
    prefix: "ainInitial",
    shape: "a unit head open to the east whose west corner joins west",
    template: [".61", "2b1"],
  },
  {
    aliases: { Southwest: "the isolated Arabic غ (ghain)" },
    glyph: "ع (isolated Arabic ain)",
    prefix: "ainIsolated",
    shape:
      "a unit hook open to the east sitting on the middle of a two-unit bar, whose west end drops a unit stroke into a two-unit base stroke, two bowls open to the east stacked",
    template: [".61", "6b1", "a31"],
  },
  {
    aliases: { Southwest: "the medial Arabic غ (ghain)" },
    glyph: "ع (medial Arabic ain)",
    prefix: "ainMedial",
    shape:
      "a unit loop on a three-unit baseline that joins east and west, its top running a unit east as the head's ear",
    template: [".671", "2bb1"],
  },
  {
    aliases: {
      Southwest:
        "the final Arabic أ (alef with hamza above), إ (alef with hamza below), and آ (alef with madda above)",
    },
    glyph: "ا (final Arabic alef)",
    prefix: "alefFinal",
    shape: "a two-unit stem whose foot runs two units east to join",
    template: ["4..", "c..", "a31"],
  },
  {
    aliases: { Southwest: "the final Arabic ب (beh), ت (teh), and ث (theh)" },
    glyph: "ٮ (final Arabic dotless beh)",
    prefix: "behFinal",
    shape:
      "a unit tip rising from the west end of a two-unit baseline that joins east, a shallow bowl open to the north",
    template: ["4..", "a31"],
  },
  {
    aliases: {
      Southwest:
        "the initial Arabic ب (beh), ت (teh), ث (theh), ن (noon), ي (yeh), and ئ (yeh with hamza above)",
    },
    glyph: "ٮ (initial Arabic dotless beh)",
    prefix: "behInitial",
    shape:
      "a unit tooth rising from the east end of a unit joining stroke that runs west",
    template: [".4", "29"],
  },
  {
    aliases: {
      Southwest: "the isolated Arabic ب (beh), ت (teh), and ث (theh)",
    },
    glyph: "ٮ (isolated Arabic dotless beh)",
    prefix: "behIsolated",
    shape:
      "a two-unit baseline with a unit tip rising from each end, a shallow bowl open to the north",
    template: ["4.4", "a39"],
  },
  {
    aliases: {
      Southwest:
        "the medial Arabic ب (beh), ت (teh), ث (theh), ن (noon), ي (yeh), and ئ (yeh with hamza above)",
    },
    glyph: "ٮ (medial Arabic dotless beh)",
    prefix: "behMedial",
    shape:
      "a unit tooth rising from the middle of a two-unit baseline that joins both east and west",
    template: [".4.", "2b1"],
  },
  {
    aliases: { Southwest: "the final Arabic ذ (thal)" },
    glyph: "د (final Arabic dal)",
    prefix: "dalFinal",
    shape:
      "a unit head stroke above a three-unit baseline, joined to it by a unit stroke one unit short of its east end, where it joins east",
    template: [".25.", "23b1"],
  },
  {
    aliases: { Southwest: "the isolated Arabic ذ (thal)" },
    glyph: "د (isolated Arabic dal)",
    prefix: "dalIsolated",
    shape:
      "a unit head stroke above a two-unit base stroke, their east ends joined by a unit stroke",
    template: [".25", "239"],
  },
  {
    aliases: { Southwest: "the final Arabic ف (feh)" },
    glyph: "ڡ (final Arabic dotless feh)",
    prefix: "fehFinal",
    shape:
      "a unit loop on a four-unit baseline that joins east, with a unit tip rising at its west end",
    template: ["4.65.", "a3bb1"],
  },
  {
    aliases: {
      Southwest: "the initial Arabic ف (feh), ٯ (dotless qaf), and ق (qaf)",
    },
    glyph: "ڡ (initial Arabic dotless feh)",
    prefix: "fehInitial",
    shape:
      "a unit loop raised on a unit neck at its east side, whose foot runs two units west to join",
    template: [".65", ".ad", "239"],
  },
  {
    aliases: { Southwest: "the isolated Arabic ف (feh)" },
    glyph: "ڡ (isolated Arabic dotless feh)",
    prefix: "fehIsolated",
    shape:
      "a unit loop at the east end of a three-unit baseline with a unit tip rising at its west end",
    template: ["4.65", "a3b9"],
  },
  {
    aliases: {
      Southwest: "the medial Arabic ف (feh), ٯ (dotless qaf), and ق (qaf)",
    },
    glyph: "ڡ (medial Arabic dotless feh)",
    prefix: "fehMedial",
    shape:
      "a unit loop raised on a unit neck at its east side, standing on a three-unit baseline that joins east and west",
    template: [".65.", ".ad.", "23b1"],
  },
  {
    aliases: { Southwest: "the final Arabic ج (jeem) and خ (khah)" },
    glyph: "ح (final Arabic hah)",
    prefix: "hahFinal",
    shape:
      "a two-unit joining stroke running east from a one-step staircase that drops west into a two-unit base stroke running east, its curve drawn as an orthogonal zig-zag",
    template: [".631", "69..", "a31."],
  },
  {
    aliases: { Southwest: "the initial Arabic ج (jeem) and خ (khah)" },
    glyph: "ح (initial Arabic hah)",
    prefix: "hahInitial",
    shape:
      "a unit head stroke running east from a one-step staircase that drops west onto a unit joining stroke, its curve drawn as an orthogonal zig-zag",
    template: ["..61", ".69.", "29.."],
  },
  {
    aliases: { Southwest: "the isolated Arabic ج (jeem) and خ (khah)" },
    glyph: "ح (isolated Arabic hah)",
    prefix: "hahIsolated",
    shape:
      "a unit head stroke running east from a one-step staircase that drops west into a two-unit base stroke running east, its curve drawn as an orthogonal zig-zag",
    template: [".61", "69.", "a31"],
  },
  {
    aliases: { Southwest: "the medial Arabic ج (jeem) and خ (khah)" },
    glyph: "ح (medial Arabic hah)",
    prefix: "hahMedial",
    shape:
      "a unit head stroke running east from a one-step staircase that drops west onto a two-unit baseline joining east and west, its curve drawn as an orthogonal zig-zag",
    template: ["..61", ".69.", "2b1."],
  },
  {
    aliases: { Southwest: "the final Arabic ة (teh marbuta)" },
    glyph: "ه (final Arabic heh)",
    prefix: "hehFinal",
    shape: "a two-unit-tall loop joined east from the middle of its east side",
    template: ["65.", "ce1", "a9."],
  },
  {
    glyph: "ه (initial Arabic heh)",
    prefix: "hehInitial",
    shape: "two stacked unit loops whose southwest corner joins west",
    template: [".65", ".ed", "2b9"],
  },
  {
    glyph: "ه (medial Arabic heh)",
    prefix: "hehMedial",
    shape:
      "a unit loop above and a unit loop below a three-unit baseline that joins east and west",
    template: [".65.", "2ff1", ".a9."],
  },
  {
    glyph: "ك (final Arabic kaf)",
    prefix: "kafFinal",
    shape:
      "a two-unit stem at the west end of a three-unit baseline that joins east, with a unit tip rising one unit short of its east end",
    template: ["4...", "c.4.", "a3b1"],
  },
  {
    glyph: "ك (initial Arabic kaf)",
    prefix: "kafInitial",
    shape:
      "a three-unit top stroke running west from a unit stem whose foot joins west",
    template: ["2335", "..29"],
  },
  {
    glyph: "ك (isolated Arabic kaf)",
    prefix: "kafIsolated",
    shape:
      "a two-unit baseline with a two-unit stem rising from its west end and a unit tip rising from its east end",
    template: ["4..", "c.4", "a39"],
  },
  {
    glyph: "ك (medial Arabic kaf)",
    prefix: "kafMedial",
    shape:
      "a three-unit top stroke running west from a unit stem standing on a two-unit baseline that joins east and west",
    template: ["2335.", "..2b1"],
  },
  {
    glyph: "ل (final Arabic lam)",
    prefix: "lamFinal",
    shape:
      "a three-unit stem standing one unit short of the east end of a three-unit baseline that joins east, with a unit tip rising at its west end",
    template: ["..4.", "..c.", "4.c.", "a3b1"],
  },
  {
    glyph: "ل (initial Arabic lam)",
    prefix: "lamInitial",
    shape: "a three-unit stem whose foot joins west",
    template: [".4", ".c", ".c", "29"],
  },
  {
    glyph: "ل (isolated Arabic lam)",
    prefix: "lamIsolated",
    shape:
      "a three-unit stem dropping into a two-unit bowl with a unit tip rising at its west end",
    template: ["..4", "..c", "4.c", "a39"],
  },
  {
    glyph: "ل (medial Arabic lam)",
    prefix: "lamMedial",
    shape:
      "a three-unit stem standing on a two-unit baseline that joins east and west",
    template: [".4.", ".c.", ".c.", "2b1"],
  },
] as const satisfies readonly LetterFacts[];
