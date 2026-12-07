import type {
  CardDeckSeed,
  CardRankSeed,
  CardSuitSeed,
  PlayingCardSuitSeed,
} from "./card.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The two decks. */
export const CARD_DECK_SEEDS: readonly CardDeckSeed[] = [
  {
    emoji: "🃏",
    latinName: "Lenormandus",
    name: "Lenormand",
    note: "Practical",
  },
  {
    emoji: "🎴",
    latinName: "Tarocus",
    name: "Tarot",
    note: "Mystical",
  },
];

/** The four tarot suits and the major arcana. */
export const CARD_SUIT_SEEDS: readonly CardSuitSeed[] = [
  {
    element: null,
    emoji: "🔮",
    latinName: "Arcana Maior",
    name: "Major Arcana",
    note: "Major events, large changes",
  },
  {
    element: "Fire",
    emoji: "🪄",
    latinName: "Eques",
    name: "Wands",
    note: "Inspiration, drive, willpower, passion",
  },
  {
    element: "Water",
    emoji: "🍵",
    latinName: "Poculi",
    name: "Cups",
    note: "Emotion, feelings, intuition, relationships",
  },
  {
    element: "Air",
    emoji: "⚔️",
    latinName: "Gladii",
    name: "Swords",
    note: "Logic, ideas, intellect, communication",
  },
  {
    element: "Earth",
    emoji: "🪙",
    latinName: "Pentastertii",
    name: "Pentacles",
    note: "Nature, body, material world, stability",
  },
];

/** The four playing-card suits and their tarot suits. */
export const PLAYING_CARD_SUIT_SEEDS: readonly PlayingCardSuitSeed[] = [
  {
    emoji: "♥️",
    latinName: "Corda",
    name: "Hearts",
    note: "Inspiration, drive, willpower, passion",
    tarotSuit: "Wands",
  },
  {
    emoji: "♣️",
    latinName: "Fustibus",
    name: "Clubs",
    note: "Emotion, feelings, intuition, relationships",
    tarotSuit: "Cups",
  },
  {
    emoji: "♦️",
    latinName: "Crystallini",
    name: "Diamonds",
    note: "Logic, ideas, intellect, communication",
    tarotSuit: "Swords",
  },
  {
    emoji: "♠️",
    latinName: "Ligones",
    name: "Spades",
    note: "Nature, body, material world, stability",
    tarotSuit: "Pentacles",
  },
];

/** The 15 ranks, Ace to King, Page split from Jack. */
export const CARD_RANK_SEEDS: readonly CardRankSeed[] = [
  {
    emoji: "1️⃣",
    latinName: "Solus",
    name: "Ace",
    note: "Leadership, independence, pioneering",
    numeral: "I",
    sefirah: "Kether (Crown)",
  },
  {
    emoji: "2️⃣",
    latinName: "Duo",
    name: "Two",
    note: "Partnership, diplomacy, sensitivity",
    numeral: "II",
    sefirah: "Chokmah (Wisdom)",
  },
  {
    emoji: "3️⃣",
    latinName: "Tres",
    name: "Three",
    note: "Creativity, expression, joy",
    numeral: "III",
    sefirah: "Binah (Understanding)",
  },
  {
    emoji: "4️⃣",
    latinName: "Quattuor",
    name: "Four",
    note: "Stability, practicality, foundation",
    numeral: "IV",
    sefirah: "Chesed (Mercy)",
  },
  {
    emoji: "5️⃣",
    latinName: "Quinque",
    name: "Five",
    note: "Freedom, change, adventure",
    numeral: "V",
    sefirah: "Geburah (Strength)",
  },
  {
    emoji: "6️⃣",
    latinName: "Sex",
    name: "Six",
    note: "Harmony, responsibility, nurturing",
    numeral: "VI",
    sefirah: "Tiphareth (Beauty)",
  },
  {
    emoji: "7️⃣",
    latinName: "Septem",
    name: "Seven",
    note: "Spirituality, introspection, wisdom",
    numeral: "VII",
    sefirah: "Netzach (Victory)",
  },
  {
    emoji: "8️⃣",
    latinName: "Octo",
    name: "Eight",
    note: "Power, ambition, material success",
    numeral: "VIII",
    sefirah: "Hod (Splendor)",
  },
  {
    emoji: "9️⃣",
    latinName: "Novem",
    name: "Nine",
    note: "Completion, humanitarianism, universal love",
    numeral: "IX",
    sefirah: "Yesod (Foundation)",
  },
  {
    emoji: "🔟",
    latinName: "Decem",
    name: "Ten",
    numeral: "X",
    sefirah: "Malkuth (Kingdom)",
  },
  {
    emoji: "🧑",
    latinName: "Improbus",
    name: "Jack",
    numeral: "XI",
    sefirah: "Malkuth (Kingdom)",
  },
  {
    emoji: "🧑",
    latinName: "Pagus",
    name: "Page",
    numeral: "XI",
    sefirah: "Malkuth (Kingdom)",
  },
  {
    emoji: "🎠",
    latinName: "Equester",
    name: "Knight",
    numeral: "XI",
    sefirah: "Tiphareth (Beauty)",
  },
  {
    emoji: "👸",
    latinName: "Regina",
    name: "Queen",
    numeral: "XII",
    sefirah: "Binah (Understanding)",
  },
  {
    emoji: "🤴",
    latinName: "Rex",
    name: "King",
    numeral: "XIII",
    sefirah: "Chokmah (Wisdom)",
  },
];
