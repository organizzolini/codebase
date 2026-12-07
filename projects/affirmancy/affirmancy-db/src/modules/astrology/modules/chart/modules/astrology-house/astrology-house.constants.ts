import type { SubjectSeed } from "../../../../../subject/subject.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The 12 houses, named as `subjects.py` names them. */
export const ASTROLOGY_HOUSE_SEEDS: readonly SubjectSeed[] = [
  {
    emoji: "🪪",
    name: "First House (Ascendant)",
    note: "The First House governs self, identity, consciousness, ego, our focus and appearance.",
    rank: 1,
    slug: "first-house",
    symbol: "Ⅰ",
  },
  {
    emoji: "💵",
    name: "Second House",
    note: "The Second House governs finances, possessions, values, self worth, lending and material desires.",
    rank: 2,
    symbol: "ⅠⅠ",
  },
  {
    emoji: "💬",
    name: "Third House",
    note: "The Third House governs language, communication, technology, transport, education and perception.",
    rank: 3,
    symbol: "ⅠⅠⅠ",
  },
  {
    emoji: "🏡",
    name: "Fourth House (Imum Coeli)",
    note: "The Fourth House governs family, home, ancestry, nurturing parent, youth and origins.",
    rank: 4,
    slug: "fourth-house",
    symbol: "ⅠⅤ",
  },
  {
    emoji: "🎉",
    name: "Fifth House",
    note: "The Fifth House governs fun, games, pleasure, play, hobbies, casual sex, entertainment and first child.",
    rank: 5,
    symbol: "Ⅴ",
  },
  {
    emoji: "🏥",
    name: "Sixth House",
    note: "The Sixth House governs work, service, health, vitality, healing, pets, routines, hygiene and duty.",
    rank: 6,
    symbol: "ⅤⅠ",
  },
  {
    emoji: "💑",
    name: "Seventh House (Descendant)",
    note: "The Seventh House governs relationships, marriage, business partners, enemies and contracts.",
    rank: 7,
    slug: "seventh-house",
    symbol: "ⅤⅠⅠ",
  },
  {
    emoji: "🪦",
    name: "Eighth House",
    note: "The Eighth House governs inheritances, death, sexuality, transformation, occult and letting go.",
    rank: 8,
    symbol: "ⅤⅠⅠⅠ",
  },
  {
    emoji: "🧭",
    name: "Ninth House",
    note: "The Ninth House governs ideology, worldview, higher learning, travel, spirituality, religion and law.",
    rank: 9,
    symbol: "ⅠⅩ",
  },
  {
    emoji: "🎯",
    name: "Tenth House (Medium Coeli)",
    note: "The Tenth House governs career, social contributions, reputation, power and influence.",
    rank: 10,
    slug: "tenth-house",
    symbol: "Ⅹ",
  },
  {
    emoji: "👯",
    name: "Eleventh House",
    note: "The Eleventh House governs community, friendships, wishes, charity and earned wealth.",
    rank: 11,
    symbol: "ⅩⅠ",
  },
  {
    emoji: "🤫",
    name: "Twelfth House",
    note: "The Twelfth House governs secrets, fears, hidden desires, dreams and fantasies.",
    rank: 12,
    symbol: "ⅩⅠⅠ",
  },
];
