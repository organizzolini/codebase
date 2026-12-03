import type { GuidonianHandPositionSeed } from "../../music.types";

/** The verified positions, 1 to 4 only. */
export const GUIDONIAN_HAND_POSITION_SEEDS: readonly GuidonianHandPositionSeed[] =
  [
    {
      alternatePitch: null,
      emoji: "🎼1️⃣",
      handPhalanx: "First Thumb Phalanx",
      name: "Gamma Ut",
      note: "The lowest note of the gamut, G2, at the tip of the thumb (Wikipedia, Met Museum); its name gave us the word gamut, and the hand names relative notes, unlike the modern Solfeggio frequencies.",
      noteName: "Gamma ut",
      pitch: "G2",
      position: 1,
      rank: 1,
    },
    {
      alternatePitch: null,
      emoji: "🎼2️⃣",
      handPhalanx: "Second Thumb Phalanx",
      name: "A Re",
      note: "The note A2 at the inside of the thumb knuckle (Wikipedia, one source), sung re in the hard hexachord; the hand names relative notes, unlike the modern Solfeggio frequencies.",
      noteName: "A re",
      pitch: "A2",
      position: 2,
      rank: 2,
    },
    {
      alternatePitch: null,
      emoji: "🎼3️⃣",
      handPhalanx: "Third Thumb Phalanx",
      name: "B Mi",
      note: "The note B2 at the joint at the base of the thumb (Wikipedia, one source), sung mi in the hard hexachord; the hand names relative notes, unlike the modern Solfeggio frequencies.",
      noteName: "B mi",
      pitch: "B2",
      position: 3,
      rank: 3,
    },
    {
      alternatePitch: null,
      emoji: "🎼4️⃣",
      handPhalanx: "Third Pointer Phalanx",
      name: "C Fa Ut",
      note: "The note C3 at the joint at the base of the index finger (Wikipedia, one source), fa in the hard hexachord and ut in the natural; the hand names relative notes, unlike the modern Solfeggio frequencies.",
      noteName: "C fa ut",
      pitch: "C3",
      position: 4,
      rank: 4,
    },
  ];
