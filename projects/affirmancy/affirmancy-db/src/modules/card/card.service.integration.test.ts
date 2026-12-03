import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  startAffirmancyDatabase,
} from "../../../testing/affirmancy-database.fixture";
import { AstrologyService } from "../astrology/astrology.service";
import { AstrologyPlanet } from "../astrology/modules/astrology-planet/astrology-planet.entity";
import { ElementService } from "../element/element.service";
import { Element } from "../element/modules/element/element.entity";
import { KabbalahService } from "../kabbalah/kabbalah.service";
import { Sefirah } from "../kabbalah/modules/sefirah/sefirah.entity";
import { Subject } from "../subject/modules/subject/subject.entity";
import { SubjectService } from "../subject/subject.service";

import { CardService } from "./card.service";
import { CardDeck } from "./modules/card-deck/card-deck.entity";
import { CardRank } from "./modules/card-rank/card-rank.entity";
import { CardSuit } from "./modules/card-suit/card-suit.entity";
import { Decan } from "./modules/decan/decan.entity";
import { LenormandCard } from "./modules/lenormand-card/lenormand-card.entity";
import { PlayingCardSuit } from "./modules/playing-card-suit/playing-card-suit.entity";
import { TarotCard } from "./modules/tarot-card/tarot-card.entity";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { EntityManager } from "typeorm";

const SCHEMA_NAME = "affirmancy";

const UNIQUE_VIOLATION_CODE = "23505";
const RESTRICT_VIOLATION_CODE = "23001";
const CHECK_VIOLATION_CODE = "23514";

const TABLE_NAMES = [
  "card_decks",
  "card_ranks",
  "card_suits",
  "decans",
  "lenormand_cards",
  "playing_card_suits",
  "subjects",
  "tarot_cards",
];

/** The chakra the workbook names by its place in the body. */
const CHAKRA_BY_ROLE = {
  Crown: "Crown Chakra (Sahasrara)",
  Heart: "Heart Chakra (Anahata)",
  Root: "Root Chakra (Muladhara)",
  Sacral: "Sacral Chakra (Svadhisthana)",
  "Solar Plexus": "Solar Plexus Chakra (Manipura)",
  "Third Eye": "Third Eye Chakra (Ajna)",
  Throat: "Throat Chakra (Vishuddha)",
} as const;

/** Each chakra's Solfeggio tone, reached through the chakra. */
const TONE_BY_CHAKRA: Record<string, string> = {
  "Crown Chakra (Sahasrara)": "Ti",
  "Heart Chakra (Anahata)": "Fa",
  "Root Chakra (Muladhara)": "Do",
  "Sacral Chakra (Svadhisthana)": "Re",
  "Solar Plexus Chakra (Manipura)": "Mi",
  "Third Eye Chakra (Ajna)": "La",
  "Throat Chakra (Vishuddha)": "Sol",
};

/** Each element's season, time of day, direction and world. */
const ELEMENT_ATTRIBUTES: Record<string, readonly string[]> = {
  Air: ["Spring", "Dawn", "East", "Yetzirah (Formation)"],
  Earth: ["Winter", "Midnight", "North", "Assiah (Action)"],
  Fire: ["Summer", "Noon", "South", "Atziluth (Emanation)"],
  Water: ["Autumn", "Dusk", "West", "Briah (Creation)"],
};

/** Suit, Latin name, element, emoji and meaning. */
const SUITS = [
  ["Major Arcana", "Arcana Maior", null, "🔮", "Major events, large changes"],
  ["Wands", "Eques", "Fire", "🪄", "Inspiration, drive, willpower, passion"],
  [
    "Cups",
    "Poculi",
    "Water",
    "🍵",
    "Emotion, feelings, intuition, relationships",
  ],
  ["Swords", "Gladii", "Air", "⚔️", "Logic, ideas, intellect, communication"],
  [
    "Pentacles",
    "Pentastertii",
    "Earth",
    "🪙",
    "Nature, body, material world, stability",
  ],
] as const;

/** Playing-card suit, Latin name, tarot suit and emoji. */
const PLAYING_CARD_SUITS = [
  ["Hearts", "Corda", "Wands", "♥️"],
  ["Clubs", "Fustibus", "Cups", "♣️"],
  ["Diamonds", "Crystallini", "Swords", "♦️"],
  ["Spades", "Ligones", "Pentacles", "♠️"],
] as const;

/** Rank, Latin name, numeral, Sefirah and emoji. */
const RANKS = [
  ["Ace", "Solus", "I", "Kether (Crown)", "1️⃣"],
  ["Two", "Duo", "II", "Chokmah (Wisdom)", "2️⃣"],
  ["Three", "Tres", "III", "Binah (Understanding)", "3️⃣"],
  ["Four", "Quattuor", "IV", "Chesed (Mercy)", "4️⃣"],
  ["Five", "Quinque", "V", "Geburah (Strength)", "5️⃣"],
  ["Six", "Sex", "VI", "Tiphareth (Beauty)", "6️⃣"],
  ["Seven", "Septem", "VII", "Netzach (Victory)", "7️⃣"],
  ["Eight", "Octo", "VIII", "Hod (Splendor)", "8️⃣"],
  ["Nine", "Novem", "IX", "Yesod (Foundation)", "9️⃣"],
  ["Ten", "Decem", "X", "Malkuth (Kingdom)", "🔟"],
  ["Jack", "Improbus", "XI", "Malkuth (Kingdom)", "🧑"],
  ["Page", "Pagus", "XI", "Malkuth (Kingdom)", "🧑"],
  ["Knight", "Equester", "XI", "Tiphareth (Beauty)", "🎠"],
  ["Queen", "Regina", "XII", "Binah (Understanding)", "👸"],
  ["King", "Rex", "XIII", "Chokmah (Wisdom)", "🤴"],
] as const;

/** Card, suit, rank, element, modality, polarity and chakra. */
const TAROT_CARDS = [
  ["The Fool", "Major Arcana", null, "Air", "Fixed", "Negative", "Crown"],
  [
    "The Magician",
    "Major Arcana",
    null,
    "Air",
    "Mutable",
    "Positive",
    "Solar Plexus",
  ],
  [
    "The High Priestess",
    "Major Arcana",
    null,
    "Water",
    "Cardinal",
    "Negative",
    "Third Eye",
  ],
  ["The Empress", "Major Arcana", null, "Earth", "Fixed", "Positive", "Sacral"],
  [
    "The Emperor",
    "Major Arcana",
    null,
    "Fire",
    "Cardinal",
    "Negative",
    "Throat",
  ],
  [
    "The Hierophant",
    "Major Arcana",
    null,
    "Earth",
    "Fixed",
    "Positive",
    "Throat",
  ],
  ["The Lovers", "Major Arcana", null, "Air", "Mutable", "Negative", "Sacral"],
  [
    "The Chariot",
    "Major Arcana",
    null,
    "Water",
    "Cardinal",
    "Positive",
    "Solar Plexus",
  ],
  [
    "Strength",
    "Major Arcana",
    null,
    "Fire",
    "Fixed",
    "Negative",
    "Solar Plexus",
  ],
  [
    "The Hermit",
    "Major Arcana",
    null,
    "Earth",
    "Mutable",
    "Positive",
    "Throat",
  ],
  [
    "Wheel of Fortune",
    "Major Arcana",
    null,
    "Fire",
    "Mutable",
    "Negative",
    "Crown",
  ],
  [
    "Justice",
    "Major Arcana",
    null,
    "Air",
    "Cardinal",
    "Positive",
    "Solar Plexus",
  ],
  [
    "The Hanged Man",
    "Major Arcana",
    null,
    "Water",
    "Mutable",
    "Negative",
    "Third Eye",
  ],
  ["Death", "Major Arcana", null, "Water", "Fixed", "Positive", "Sacral"],
  ["Temperance", "Major Arcana", null, "Fire", "Mutable", "Negative", "Heart"],
  ["The Devil", "Major Arcana", null, "Earth", "Cardinal", "Positive", "Root"],
  ["The Tower", "Major Arcana", null, "Fire", "Cardinal", "Negative", "Root"],
  ["The Star", "Major Arcana", null, "Air", "Fixed", "Positive", "Heart"],
  [
    "The Moon",
    "Major Arcana",
    null,
    "Water",
    "Mutable",
    "Negative",
    "Third Eye",
  ],
  ["The Sun", "Major Arcana", null, "Fire", "Fixed", "Positive", "Heart"],
  ["Judgment", "Major Arcana", null, "Fire", "Fixed", "Negative", "Throat"],
  ["The World", "Major Arcana", null, "Earth", "Cardinal", "Positive", "Crown"],
  ["The Ace of Wands", "Wands", "Ace", "Fire", "Cardinal", "Positive", "Crown"],
  [
    "The Two of Wands",
    "Wands",
    "Two",
    "Fire",
    "Cardinal",
    "Positive",
    "Solar Plexus",
  ],
  [
    "The Three of Wands",
    "Wands",
    "Three",
    "Fire",
    "Cardinal",
    "Positive",
    "Solar Plexus",
  ],
  [
    "The Four of Wands",
    "Wands",
    "Four",
    "Fire",
    "Cardinal",
    "Positive",
    "Solar Plexus",
  ],
  [
    "The Five of Wands",
    "Wands",
    "Five",
    "Fire",
    "Fixed",
    "Positive",
    "Solar Plexus",
  ],
  [
    "The Six of Wands",
    "Wands",
    "Six",
    "Fire",
    "Fixed",
    "Positive",
    "Solar Plexus",
  ],
  [
    "The Seven of Wands",
    "Wands",
    "Seven",
    "Fire",
    "Fixed",
    "Positive",
    "Solar Plexus",
  ],
  [
    "The Eight of Wands",
    "Wands",
    "Eight",
    "Fire",
    "Mutable",
    "Positive",
    "Solar Plexus",
  ],
  [
    "The Nine of Wands",
    "Wands",
    "Nine",
    "Fire",
    "Mutable",
    "Positive",
    "Solar Plexus",
  ],
  [
    "The Ten of Wands",
    "Wands",
    "Ten",
    "Fire",
    "Mutable",
    "Positive",
    "Solar Plexus",
  ],
  [
    "The Page of Wands",
    "Wands",
    "Page",
    "Earth",
    "Mutable",
    "Positive",
    "Third Eye",
  ],
  [
    "The Knight of Wands",
    "Wands",
    "Knight",
    "Fire",
    "Fixed",
    "Positive",
    "Third Eye",
  ],
  [
    "The Queen of Wands",
    "Wands",
    "Queen",
    "Water",
    "Cardinal",
    "Positive",
    "Third Eye",
  ],
  [
    "The King of Wands",
    "Wands",
    "King",
    "Air",
    "Mutable",
    "Positive",
    "Third Eye",
  ],
  ["The Ace of Cups", "Cups", "Ace", "Water", "Cardinal", "Negative", "Crown"],
  ["The Two of Cups", "Cups", "Two", "Water", "Cardinal", "Negative", "Sacral"],
  [
    "The Three of Cups",
    "Cups",
    "Three",
    "Water",
    "Cardinal",
    "Negative",
    "Sacral",
  ],
  [
    "The Four of Cups",
    "Cups",
    "Four",
    "Water",
    "Cardinal",
    "Negative",
    "Sacral",
  ],
  ["The Five of Cups", "Cups", "Five", "Water", "Fixed", "Negative", "Sacral"],
  ["The Six of Cups", "Cups", "Six", "Water", "Fixed", "Negative", "Sacral"],
  [
    "The Seven of Cups",
    "Cups",
    "Seven",
    "Water",
    "Fixed",
    "Negative",
    "Sacral",
  ],
  [
    "The Eight of Cups",
    "Cups",
    "Eight",
    "Water",
    "Mutable",
    "Negative",
    "Sacral",
  ],
  [
    "The Nine of Cups",
    "Cups",
    "Nine",
    "Water",
    "Mutable",
    "Negative",
    "Sacral",
  ],
  ["The Ten of Cups", "Cups", "Ten", "Water", "Mutable", "Negative", "Sacral"],
  [
    "The Page of Cups",
    "Cups",
    "Page",
    "Earth",
    "Mutable",
    "Negative",
    "Third Eye",
  ],
  [
    "The Knight of Cups",
    "Cups",
    "Knight",
    "Fire",
    "Fixed",
    "Negative",
    "Third Eye",
  ],
  [
    "The Queen of Cups",
    "Cups",
    "Queen",
    "Water",
    "Cardinal",
    "Negative",
    "Third Eye",
  ],
  [
    "The King of Cups",
    "Cups",
    "King",
    "Air",
    "Mutable",
    "Negative",
    "Third Eye",
  ],
  [
    "The Ace of Swords",
    "Swords",
    "Ace",
    "Air",
    "Cardinal",
    "Positive",
    "Crown",
  ],
  ["The Two of Swords", "Swords", "Two", "Air", "Fixed", "Positive", "Throat"],
  [
    "The Three of Swords",
    "Swords",
    "Three",
    "Air",
    "Mutable",
    "Positive",
    "Throat",
  ],
  [
    "The Four of Swords",
    "Swords",
    "Four",
    "Air",
    "Cardinal",
    "Positive",
    "Throat",
  ],
  [
    "The Five of Swords",
    "Swords",
    "Five",
    "Air",
    "Fixed",
    "Positive",
    "Throat",
  ],
  [
    "The Six of Swords",
    "Swords",
    "Six",
    "Air",
    "Mutable",
    "Positive",
    "Throat",
  ],
  [
    "The Seven of Swords",
    "Swords",
    "Seven",
    "Air",
    "Cardinal",
    "Positive",
    "Throat",
  ],
  [
    "The Eight of Swords",
    "Swords",
    "Eight",
    "Air",
    "Fixed",
    "Positive",
    "Throat",
  ],
  [
    "The Nine of Swords",
    "Swords",
    "Nine",
    "Air",
    "Mutable",
    "Positive",
    "Throat",
  ],
  [
    "The Ten of Swords",
    "Swords",
    "Ten",
    "Air",
    "Cardinal",
    "Positive",
    "Throat",
  ],
  [
    "The Page of Swords",
    "Swords",
    "Page",
    "Earth",
    "Mutable",
    "Positive",
    "Third Eye",
  ],
  [
    "The Knight of Swords",
    "Swords",
    "Knight",
    "Fire",
    "Fixed",
    "Positive",
    "Third Eye",
  ],
  [
    "The Queen of Swords",
    "Swords",
    "Queen",
    "Water",
    "Cardinal",
    "Positive",
    "Third Eye",
  ],
  [
    "The King of Swords",
    "Swords",
    "King",
    "Air",
    "Mutable",
    "Positive",
    "Third Eye",
  ],
  [
    "The Ace of Pentacles",
    "Pentacles",
    "Ace",
    "Earth",
    "Cardinal",
    "Negative",
    "Crown",
  ],
  [
    "The Two of Pentacles",
    "Pentacles",
    "Two",
    "Earth",
    "Fixed",
    "Negative",
    "Root",
  ],
  [
    "The Three of Pentacles",
    "Pentacles",
    "Three",
    "Earth",
    "Mutable",
    "Negative",
    "Root",
  ],
  [
    "The Four of Pentacles",
    "Pentacles",
    "Four",
    "Earth",
    "Cardinal",
    "Negative",
    "Root",
  ],
  [
    "The Five of Pentacles",
    "Pentacles",
    "Five",
    "Earth",
    "Fixed",
    "Negative",
    "Root",
  ],
  [
    "The Six of Pentacles",
    "Pentacles",
    "Six",
    "Earth",
    "Mutable",
    "Negative",
    "Root",
  ],
  [
    "The Seven of Pentacles",
    "Pentacles",
    "Seven",
    "Earth",
    "Cardinal",
    "Negative",
    "Root",
  ],
  [
    "The Eight of Pentacles",
    "Pentacles",
    "Eight",
    "Earth",
    "Fixed",
    "Negative",
    "Root",
  ],
  [
    "The Nine of Pentacles",
    "Pentacles",
    "Nine",
    "Earth",
    "Mutable",
    "Negative",
    "Root",
  ],
  [
    "The Ten of Pentacles",
    "Pentacles",
    "Ten",
    "Earth",
    "Cardinal",
    "Negative",
    "Root",
  ],
  [
    "The Page of Pentacles",
    "Pentacles",
    "Page",
    "Earth",
    "Mutable",
    "Negative",
    "Third Eye",
  ],
  [
    "The Knight of Pentacles",
    "Pentacles",
    "Knight",
    "Fire",
    "Fixed",
    "Negative",
    "Third Eye",
  ],
  [
    "The Queen of Pentacles",
    "Pentacles",
    "Queen",
    "Water",
    "Cardinal",
    "Negative",
    "Third Eye",
  ],
  [
    "The King of Pentacles",
    "Pentacles",
    "King",
    "Air",
    "Mutable",
    "Negative",
    "Third Eye",
  ],
] as const;

/** Lenormand card with its playing card, links and attributes. */
const LENORMAND_CARDS = [
  [
    "Rider",
    "Hearts",
    "Nine",
    "Chokmah (Wisdom)",
    "Gemini",
    "Mercury",
    "Fire",
    "Mutable",
    "Positive",
    "Solar Plexus",
  ],
  [
    "Clover",
    "Diamonds",
    "Six",
    "Chesed (Mercy)",
    "Sagittarius",
    "Jupiter",
    "Air",
    "Mutable",
    "Negative",
    "Heart",
  ],
  [
    "Ship",
    "Spades",
    "Ten",
    "Chokmah (Wisdom)",
    "Sagittarius",
    "Jupiter",
    "Earth",
    "Mutable",
    "Positive",
    "Throat",
  ],
  [
    "House",
    "Hearts",
    "King",
    "Geburah (Strength)",
    "Cancer",
    "Moon",
    "Fire",
    "Cardinal",
    "Negative",
    "Root",
  ],
  [
    "Tree",
    "Hearts",
    "Seven",
    "Yesod (Foundation)",
    "Capricorn",
    "Saturn",
    "Fire",
    "Cardinal",
    "Positive",
    "Root",
  ],
  [
    "Clouds",
    "Clubs",
    "King",
    "Geburah (Strength)",
    "Pisces",
    "Neptune",
    "Water",
    "Mutable",
    "Negative",
    "Root",
  ],
  [
    "Snake",
    "Clubs",
    "Queen",
    "Malkuth (Kingdom)",
    "Cancer",
    "Moon",
    "Water",
    "Cardinal",
    "Positive",
    "Sacral",
  ],
  [
    "Coffin",
    "Diamonds",
    "Nine",
    "Yesod (Foundation)",
    "Scorpio",
    "Pluto",
    "Air",
    "Fixed",
    "Negative",
    "Heart",
  ],
  [
    "Bouquet",
    "Spades",
    "Queen",
    "Chesed (Mercy)",
    "Sagittarius",
    "Jupiter",
    "Earth",
    "Mutable",
    "Positive",
    "Heart",
  ],
  [
    "Scythe",
    "Diamonds",
    "Jack",
    "Geburah (Strength)",
    "Scorpio",
    "Pluto",
    "Air",
    "Fixed",
    "Negative",
    "Root",
  ],
  [
    "Whip",
    "Clubs",
    "Jack",
    "Geburah (Strength)",
    "Scorpio",
    "Lilith",
    "Water",
    "Fixed",
    "Positive",
    "Solar Plexus",
  ],
  [
    "Birds",
    "Diamonds",
    "Seven",
    "Netzach (Victory)",
    "Aquarius",
    "Uranus",
    "Air",
    "Fixed",
    "Negative",
    "Throat",
  ],
  [
    "Child",
    "Spades",
    "Jack",
    "Binah (Understanding)",
    "Leo",
    "Sun",
    "Earth",
    "Fixed",
    "Positive",
    "Sacral",
  ],
  [
    "Fox",
    "Clubs",
    "Nine",
    "Hod (Splendor)",
    "Scorpio",
    "Pluto",
    "Water",
    "Fixed",
    "Negative",
    "Solar Plexus",
  ],
  [
    "Bear",
    "Clubs",
    "Ten",
    "Netzach (Victory)",
    "Aries",
    "Mars",
    "Water",
    "Cardinal",
    "Positive",
    "Root",
  ],
  [
    "Stars",
    "Hearts",
    "Six",
    "Yesod (Foundation)",
    "Pisces",
    "Neptune",
    "Fire",
    "Mutable",
    "Negative",
    "Heart",
  ],
  [
    "Stork",
    "Hearts",
    "Queen",
    "Binah (Understanding)",
    "Gemini",
    "Mercury",
    "Fire",
    "Mutable",
    "Positive",
    "Sacral",
  ],
  [
    "Dog",
    "Hearts",
    "Ten",
    "Yesod (Foundation)",
    "Aquarius",
    "Uranus",
    "Fire",
    "Fixed",
    "Negative",
    "Heart",
  ],
  [
    "Tower",
    "Spades",
    "Six",
    "Hod (Splendor)",
    "Capricorn",
    "Saturn",
    "Earth",
    "Cardinal",
    "Positive",
    "Solar Plexus",
  ],
  [
    "Garden",
    "Spades",
    "Eight",
    "Chesed (Mercy)",
    "Aquarius",
    "Uranus",
    "Earth",
    "Fixed",
    "Negative",
    "Heart",
  ],
  [
    "Mountain",
    "Clubs",
    "Eight",
    "Chokmah (Wisdom)",
    "Aries",
    "Mars",
    "Water",
    "Cardinal",
    "Positive",
    "Root",
  ],
  [
    "Crossroads",
    "Diamonds",
    "Queen",
    "Malkuth (Kingdom)",
    "Libra",
    "Venus",
    "Air",
    "Cardinal",
    "Negative",
    "Solar Plexus",
  ],
  [
    "Mice",
    "Clubs",
    "Seven",
    "Malkuth (Kingdom)",
    "Libra",
    "Chiron",
    "Water",
    "Cardinal",
    "Positive",
    "Root",
  ],
  [
    "Heart",
    "Hearts",
    "Jack",
    "Tiphareth (Beauty)",
    "Leo",
    "Sun",
    "Fire",
    "Fixed",
    "Negative",
    "Sacral",
  ],
  [
    "Ring",
    "Clubs",
    "Ace",
    "Tiphareth (Beauty)",
    "Libra",
    "Venus",
    "Water",
    "Cardinal",
    "Positive",
    "Sacral",
  ],
  [
    "Book",
    "Diamonds",
    "Ten",
    "Hod (Splendor)",
    "Pisces",
    "Neptune",
    "Air",
    "Mutable",
    "Negative",
    "Throat",
  ],
  [
    "Letter",
    "Spades",
    "Seven",
    "Hod (Splendor)",
    "Gemini",
    "Mercury",
    "Earth",
    "Mutable",
    "Positive",
    "Heart",
  ],
  [
    "Man",
    "Hearts",
    "Ace",
    "Malkuth (Kingdom)",
    "Aries",
    "Mars",
    "Fire",
    "Cardinal",
    "Positive",
    "Solar Plexus",
  ],
  [
    "Gentleman",
    "Hearts",
    "Ace",
    "Malkuth (Kingdom)",
    "Aries",
    "Mars",
    "Fire",
    "Cardinal",
    "Negative",
    "Solar Plexus",
  ],
  [
    "Woman",
    "Spades",
    "Ace",
    "Netzach (Victory)",
    "Taurus",
    "Venus",
    "Earth",
    "Fixed",
    "Positive",
    "Sacral",
  ],
  [
    "Lady",
    "Spades",
    "Ace",
    "Netzach (Victory)",
    "Taurus",
    "Venus",
    "Earth",
    "Fixed",
    "Negative",
    "Sacral",
  ],
  [
    "Lily",
    "Spades",
    "King",
    "Netzach (Victory)",
    "Virgo",
    "Chiron",
    "Earth",
    "Mutable",
    "Negative",
    "Sacral",
  ],
  [
    "Sun",
    "Diamonds",
    "Ace",
    "Tiphareth (Beauty)",
    "Leo",
    "Sun",
    "Air",
    "Fixed",
    "Positive",
    "Third Eye",
  ],
  [
    "Moon",
    "Hearts",
    "Eight",
    "Chesed (Mercy)",
    "Cancer",
    "Moon",
    "Fire",
    "Cardinal",
    "Negative",
    "Third Eye",
  ],
  [
    "Key",
    "Diamonds",
    "Eight",
    "Yesod (Foundation)",
    "Taurus",
    "Venus",
    "Air",
    "Fixed",
    "Positive",
    "Solar Plexus",
  ],
  [
    "Fish",
    "Diamonds",
    "King",
    "Malkuth (Kingdom)",
    "Taurus",
    "Venus",
    "Air",
    "Fixed",
    "Negative",
    "Third Eye",
  ],
  [
    "Anchor",
    "Spades",
    "Nine",
    "Binah (Understanding)",
    "Capricorn",
    "Saturn",
    "Earth",
    "Cardinal",
    "Positive",
    "Throat",
  ],
  [
    "Cross",
    "Clubs",
    "Six",
    "Kether (Crown)",
    null,
    "Lilith",
    "Water",
    "Fixed",
    "Negative",
    "Third Eye",
  ],
] as const;

/** Pip card, its decan, and the decan's sign and planet. */
const PIP_CARDS = [
  ["The Two of Wands", "First Decan of Aries", "Aries", "Mars"],
  ["The Three of Wands", "Second Decan of Aries", "Aries", "Sun"],
  ["The Four of Wands", "Third Decan of Aries", "Aries", "Venus"],
  ["The Five of Wands", "First Decan of Leo", "Leo", "Saturn"],
  ["The Six of Wands", "Second Decan of Leo", "Leo", "Jupiter"],
  ["The Seven of Wands", "Third Decan of Leo", "Leo", "Mars"],
  [
    "The Eight of Wands",
    "First Decan of Sagittarius",
    "Sagittarius",
    "Mercury",
  ],
  ["The Nine of Wands", "Second Decan of Sagittarius", "Sagittarius", "Moon"],
  ["The Ten of Wands", "Third Decan of Sagittarius", "Sagittarius", "Saturn"],
  ["The Two of Cups", "First Decan of Cancer", "Cancer", "Venus"],
  ["The Three of Cups", "Second Decan of Cancer", "Cancer", "Mercury"],
  ["The Four of Cups", "Third Decan of Cancer", "Cancer", "Moon"],
  ["The Five of Cups", "First Decan of Scorpio", "Scorpio", "Mars"],
  ["The Six of Cups", "Second Decan of Scorpio", "Scorpio", "Sun"],
  ["The Seven of Cups", "Third Decan of Scorpio", "Scorpio", "Venus"],
  ["The Eight of Cups", "First Decan of Pisces", "Pisces", "Saturn"],
  ["The Nine of Cups", "Second Decan of Pisces", "Pisces", "Jupiter"],
  ["The Ten of Cups", "Third Decan of Pisces", "Pisces", "Mars"],
  ["The Two of Swords", "First Decan of Libra", "Libra", "Moon"],
  ["The Three of Swords", "Second Decan of Libra", "Libra", "Saturn"],
  ["The Four of Swords", "Third Decan of Libra", "Libra", "Jupiter"],
  ["The Five of Swords", "First Decan of Aquarius", "Aquarius", "Venus"],
  ["The Six of Swords", "Second Decan of Aquarius", "Aquarius", "Mercury"],
  ["The Seven of Swords", "Third Decan of Aquarius", "Aquarius", "Moon"],
  ["The Eight of Swords", "First Decan of Gemini", "Gemini", "Jupiter"],
  ["The Nine of Swords", "Second Decan of Gemini", "Gemini", "Mars"],
  ["The Ten of Swords", "Third Decan of Gemini", "Gemini", "Sun"],
  ["The Two of Pentacles", "First Decan of Capricorn", "Capricorn", "Jupiter"],
  ["The Three of Pentacles", "Second Decan of Capricorn", "Capricorn", "Mars"],
  ["The Four of Pentacles", "Third Decan of Capricorn", "Capricorn", "Sun"],
  ["The Five of Pentacles", "First Decan of Taurus", "Taurus", "Mercury"],
  ["The Six of Pentacles", "Second Decan of Taurus", "Taurus", "Moon"],
  ["The Seven of Pentacles", "Third Decan of Taurus", "Taurus", "Saturn"],
  ["The Eight of Pentacles", "First Decan of Virgo", "Virgo", "Sun"],
  ["The Nine of Pentacles", "Second Decan of Virgo", "Virgo", "Venus"],
  ["The Ten of Pentacles", "Third Decan of Virgo", "Virgo", "Mercury"],
] as const;

/** Ace or court card with its own sign and planet. */
const ACE_AND_COURT_CARDS = [
  ["The Ace of Wands", "Aries", "Sun"],
  ["The Page of Wands", "Sagittarius", "Jupiter"],
  ["The Knight of Wands", "Leo", "Sun"],
  ["The Queen of Wands", "Aries", "Mars"],
  ["The King of Wands", "Sagittarius", "Jupiter"],
  ["The Ace of Cups", "Cancer", "Moon"],
  ["The Page of Cups", "Pisces", "Neptune"],
  ["The Knight of Cups", "Scorpio", "Pluto"],
  ["The Queen of Cups", "Cancer", "Moon"],
  ["The King of Cups", "Pisces", "Neptune"],
  ["The Ace of Swords", "Libra", "Sun"],
  ["The Page of Swords", "Gemini", "Mercury"],
  ["The Knight of Swords", "Aquarius", "Uranus"],
  ["The Queen of Swords", "Libra", "Venus"],
  ["The King of Swords", "Gemini", "Mercury"],
  ["The Ace of Pentacles", "Capricorn", "Saturn"],
  ["The Page of Pentacles", "Virgo", "Mercury"],
  ["The Knight of Pentacles", "Taurus", "Venus"],
  ["The Queen of Pentacles", "Capricorn", "Saturn"],
  ["The King of Pentacles", "Virgo", "Mercury"],
] as const;

/** Major arcana, its Hebrew letter, and what the letter's class governs. */
const MAJOR_ARCANA = [
  ["The Fool", "Aleph", "element", "Air"],
  ["The Magician", "Beth", "planet", "Mercury"],
  ["The High Priestess", "Gimel", "planet", "Moon"],
  ["The Empress", "Daleth", "planet", "Venus"],
  ["The Emperor", "He", "sign", "Aries"],
  ["The Hierophant", "Vav", "sign", "Taurus"],
  ["The Lovers", "Zayin", "sign", "Gemini"],
  ["The Chariot", "Chet", "sign", "Cancer"],
  ["Strength", "Tet", "sign", "Leo"],
  ["The Hermit", "Yod", "sign", "Virgo"],
  ["Wheel of Fortune", "Kaf", "planet", "Jupiter"],
  ["Justice", "Lamed", "sign", "Libra"],
  ["The Hanged Man", "Mem", "element", "Water"],
  ["Death", "Nun", "sign", "Scorpio"],
  ["Temperance", "Samekh", "sign", "Sagittarius"],
  ["The Devil", "Ayin", "sign", "Capricorn"],
  ["The Tower", "Pe", "planet", "Mars"],
  ["The Star", "Tsadi", "sign", "Aquarius"],
  ["The Moon", "Qof", "sign", "Pisces"],
  ["The Sun", "Resh", "planet", "Sun"],
  ["Judgment", "Shin", "element", "Fire"],
  ["The World", "Tav", "planet", "Saturn"],
] as const;

/** Decan, sign, planet and position, in zodiac order. */
const DECANS = [
  ["First Decan of Aries", "Aries", "Mars", 1],
  ["Second Decan of Aries", "Aries", "Sun", 2],
  ["Third Decan of Aries", "Aries", "Venus", 3],
  ["First Decan of Taurus", "Taurus", "Mercury", 1],
  ["Second Decan of Taurus", "Taurus", "Moon", 2],
  ["Third Decan of Taurus", "Taurus", "Saturn", 3],
  ["First Decan of Gemini", "Gemini", "Jupiter", 1],
  ["Second Decan of Gemini", "Gemini", "Mars", 2],
  ["Third Decan of Gemini", "Gemini", "Sun", 3],
  ["First Decan of Cancer", "Cancer", "Venus", 1],
  ["Second Decan of Cancer", "Cancer", "Mercury", 2],
  ["Third Decan of Cancer", "Cancer", "Moon", 3],
  ["First Decan of Leo", "Leo", "Saturn", 1],
  ["Second Decan of Leo", "Leo", "Jupiter", 2],
  ["Third Decan of Leo", "Leo", "Mars", 3],
  ["First Decan of Virgo", "Virgo", "Sun", 1],
  ["Second Decan of Virgo", "Virgo", "Venus", 2],
  ["Third Decan of Virgo", "Virgo", "Mercury", 3],
  ["First Decan of Libra", "Libra", "Moon", 1],
  ["Second Decan of Libra", "Libra", "Saturn", 2],
  ["Third Decan of Libra", "Libra", "Jupiter", 3],
  ["First Decan of Scorpio", "Scorpio", "Mars", 1],
  ["Second Decan of Scorpio", "Scorpio", "Sun", 2],
  ["Third Decan of Scorpio", "Scorpio", "Venus", 3],
  ["First Decan of Sagittarius", "Sagittarius", "Mercury", 1],
  ["Second Decan of Sagittarius", "Sagittarius", "Moon", 2],
  ["Third Decan of Sagittarius", "Sagittarius", "Saturn", 3],
  ["First Decan of Capricorn", "Capricorn", "Jupiter", 1],
  ["Second Decan of Capricorn", "Capricorn", "Mars", 2],
  ["Third Decan of Capricorn", "Capricorn", "Sun", 3],
  ["First Decan of Aquarius", "Aquarius", "Venus", 1],
  ["Second Decan of Aquarius", "Aquarius", "Mercury", 2],
  ["Third Decan of Aquarius", "Aquarius", "Moon", 3],
  ["First Decan of Pisces", "Pisces", "Saturn", 1],
  ["Second Decan of Pisces", "Pisces", "Jupiter", 2],
  ["Third Decan of Pisces", "Pisces", "Mars", 3],
] as const;

let astrologyService: AstrologyService;
let cardService: CardService;
let database: DatabaseTestingModule;
let elementService: ElementService;
let kabbalahService: KabbalahService;
let subjectService: SubjectService;

/** Runs one statement and returns the error it raised, or "no error". */
async function failureOf(statement: string): Promise<unknown> {
  return database.dataSource.query(statement).then(
    () => "no error",
    (error: unknown) => error,
  );
}

/** The id of a lookup row, by name. */
async function lookupId(table: string, name: string): Promise<string> {
  const rows: { id: string }[] = await database.dataSource.query(
    `SELECT id FROM "${SCHEMA_NAME}"."${table}" WHERE name = '${name}'`,
  );

  return rows[0]?.id ?? "";
}

/** The id of a typed row, by the name of its subject. */
async function typedRowId(table: string, name: string): Promise<string> {
  const rows: { id: string }[] = await database.dataSource.query(
    `SELECT t.id FROM "${SCHEMA_NAME}"."${table}" t JOIN "${SCHEMA_NAME}"."subjects" s ON s.id = t.subject_id WHERE s.name = '${name}'`,
  );

  return rows[0]?.id ?? "";
}

/** Relations reaching everything a card derives by join. */
const CARD_RELATIONS = {
  chakra: { solfeggio: { subject: true }, subject: true },
  deck: true,
  element: {
    direction: true,
    season: true,
    subject: true,
    timeOfDay: true,
    world: { subject: true },
  },
  modality: { subject: true },
  planet: { subject: true },
  polarity: { subject: true },
  sign: { subject: true },
  subject: true,
};

/** Reads a Lenormand card with every link, by the name of its subject. */
async function lenormandCardNamed(name: string): Promise<LenormandCard> {
  return database.repository(LenormandCard).findOneOrFail({
    relations: {
      ...CARD_RELATIONS,
      asteroid: { subject: true },
      cardRank: true,
      playingCardSuit: { tarotSuit: { element: { subject: true } } },
      sefirah: { subject: true },
    },
    where: { subject: { name } },
  });
}

/** Runs every seed as the CLI does, in dependency order. */
async function seedAll(): Promise<void> {
  await database.dataSource.transaction(
    async (entityManager: EntityManager) => {
      await subjectService.seed(entityManager);
      await elementService.seed(entityManager);
      await astrologyService.seed(entityManager);
      await kabbalahService.seed(entityManager);
      await cardService.seed(entityManager);
    },
  );
}

/** Every row of the tables this module owns, so two snapshots can be compared. */
async function snapshotTables(columns = "*"): Promise<unknown[][]> {
  return Promise.all(
    TABLE_NAMES.map(async (tableName) => {
      const rows: unknown[] = await database.dataSource.query(
        `SELECT ${columns} FROM "${SCHEMA_NAME}"."${tableName}" ORDER BY id`,
      );

      return rows;
    }),
  );
}

/** Reads a subject by category slug and name. */
async function subjectNamed(
  categorySlug: string,
  name: string,
): Promise<Subject> {
  return database.repository(Subject).findOneOrFail({
    relations: { category: true },
    where: { category: { slug: categorySlug }, name },
  });
}

/** Reads a tarot card with every link, by the name of its subject. */
async function tarotCardNamed(name: string): Promise<TarotCard> {
  return database.repository(TarotCard).findOneOrFail({
    relations: {
      ...CARD_RELATIONS,
      cardRank: { sefirah: { subject: true } },
      decan: { planet: { subject: true }, sign: { subject: true } },
      hebrewLetter: {
        element: { subject: true },
        letterClass: true,
        planet: { subject: true },
        sign: { subject: true },
        subject: true,
      },
      suit: { element: { subject: true } },
    },
    where: { subject: { name } },
  });
}

describe(CardService, () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase({
      extraProviders: [
        AstrologyService,
        CardService,
        ElementService,
        KabbalahService,
      ],
    });
    astrologyService = database.module.get(AstrologyService);
    cardService = database.module.get(CardService);
    elementService = database.module.get(ElementService);
    kabbalahService = database.module.get(KabbalahService);
    subjectService = database.module.get(SubjectService);
    await seedAll();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  describe("schema", () => {
    it("builds the schema from the migrations alone, leaving nothing for the entities to change", async () => {
      const pending = await database.dataSource.driver
        .createSchemaBuilder()
        .log();

      expect(pending.upQueries.map(({ query }) => query)).toStrictEqual([]);
    });

    it("names the tables in plural snake case", () => {
      const tableNames = database.dataSource.entityMetadatas
        .map(({ tableName }) => tableName)
        .filter((tableName) => TABLE_NAMES.includes(tableName))
        .toSorted();

      expect(tableNames).toStrictEqual(TABLE_NAMES);
    });
  });

  describe("seeding", () => {
    it("holds every subject, typed row and lookup", async () => {
      await expect(database.repository(TarotCard).count()).resolves.toBe(78);
      await expect(database.repository(LenormandCard).count()).resolves.toBe(
        38,
      );
      await expect(database.repository(CardDeck).count()).resolves.toBe(2);
      await expect(database.repository(CardSuit).count()).resolves.toBe(5);
      await expect(database.repository(PlayingCardSuit).count()).resolves.toBe(
        4,
      );
      await expect(database.repository(CardRank).count()).resolves.toBe(15);
      await expect(database.repository(Decan).count()).resolves.toBe(36);
    });

    it("seeds twice and leaves every row identical", async () => {
      const before = await snapshotTables();

      await seedAll();

      await expect(snapshotTables()).resolves.toStrictEqual(before);
    });

    it("repairs drift in links, columns and symbolic fields, keeping every row", async () => {
      const before = await snapshotTables("id");
      const fire = await database
        .repository(Element)
        .findOneByOrFail({ subject: { name: "Fire" } });
      const hod = await database
        .repository(Sefirah)
        .findOneByOrFail({ subject: { name: "Hod (Splendor)" } });
      const sun = await database
        .repository(AstrologyPlanet)
        .findOneByOrFail({ subject: { name: "Sun" } });
      const cups = await database
        .repository(CardSuit)
        .findOneByOrFail({ name: "Cups" });

      await database.repository(TarotCard).update(
        { id: await typedRowId("tarot_cards", "The Fool") },
        {
          element: fire,
          latinName: "X",
        },
      );
      await database
        .repository(LenormandCard)
        .update(
          { id: await typedRowId("lenormand_cards", "Rider") },
          { planet: null },
        );
      await database
        .repository(Decan)
        .update({ name: "First Decan of Aries" }, { planet: sun });
      await database
        .repository(CardRank)
        .update({ name: "Ace" }, { numeral: "X", sefirah: hod });
      await database
        .repository(CardSuit)
        .update({ name: "Wands" }, { element: null });
      await database
        .repository(PlayingCardSuit)
        .update({ name: "Hearts" }, { tarotSuit: cups });
      await database
        .repository(CardDeck)
        .update({ name: "Tarot" }, { latinName: "X" });
      await database
        .repository(Subject)
        .update({ name: "The Magician" }, { emoji: null });
      await seedAll();

      await expect(snapshotTables("id")).resolves.toStrictEqual(before);
      await expect(tarotCardNamed("The Fool")).resolves.toMatchObject({
        element: { subject: { name: "Air" } },
        latinName: "Nugator",
      });
      await expect(lenormandCardNamed("Rider")).resolves.toMatchObject({
        planet: { subject: { name: "Mercury" } },
      });
      await expect(
        database.repository(Decan).findOneOrFail({
          relations: { planet: { subject: true } },
          where: { name: "First Decan of Aries" },
        }),
      ).resolves.toMatchObject({ planet: { subject: { name: "Mars" } } });
      await expect(
        database.repository(CardRank).findOneOrFail({
          relations: { sefirah: { subject: true } },
          where: { name: "Ace" },
        }),
      ).resolves.toMatchObject({
        numeral: "I",
        sefirah: { subject: { name: "Kether (Crown)" } },
      });
      await expect(
        database.repository(CardSuit).findOneOrFail({
          relations: { element: { subject: true } },
          where: { name: "Wands" },
        }),
      ).resolves.toMatchObject({ element: { subject: { name: "Fire" } } });
      await expect(
        database.repository(PlayingCardSuit).findOneOrFail({
          relations: { tarotSuit: true },
          where: { name: "Hearts" },
        }),
      ).resolves.toMatchObject({ tarotSuit: { name: "Wands" } });
      await expect(
        database.repository(CardDeck).findOneByOrFail({ name: "Tarot" }),
      ).resolves.toMatchObject({ latinName: "Tarocus" });
      await expect(
        subjectNamed("tarot-card", "The Magician"),
      ).resolves.toMatchObject({ emoji: "🧙" });
    });
  });

  describe("the lookups", () => {
    it.each(SUITS)(
      "gives the suit %s the Latin name %s, element %s, emoji %s and meaning %s",
      async (name, latinName, element, emoji, meaning) => {
        const suit = await database.repository(CardSuit).findOneOrFail({
          relations: { element: { subject: true } },
          where: { name },
        });

        expect([
          suit.latinName,
          suit.element?.subject.name ?? null,
          suit.emoji,
          suit.meaning,
        ]).toStrictEqual([latinName, element, emoji, meaning]);
      },
    );

    it.each(PLAYING_CARD_SUITS)(
      "maps the playing-card suit %s (%s) to the tarot suit %s with emoji %s",
      async (name, latinName, tarotSuit, emoji) => {
        const suit = await database.repository(PlayingCardSuit).findOneOrFail({
          relations: { tarotSuit: true },
          where: { name },
        });

        expect([suit.latinName, suit.tarotSuit.name, suit.emoji]).toStrictEqual(
          [latinName, tarotSuit, emoji],
        );
      },
    );

    it.each(RANKS)(
      "gives the rank %s the Latin name %s, numeral %s, Sefirah %s and emoji %s",
      async (name, latinName, numeral, sefirah, emoji) => {
        const rank = await database.repository(CardRank).findOneOrFail({
          relations: { sefirah: { subject: true } },
          where: { name },
        });

        expect([
          rank.latinName,
          rank.numeral,
          rank.sefirah.subject.name,
          rank.emoji,
        ]).toStrictEqual([latinName, numeral, sefirah, emoji]);
      },
    );

    it("keeps the meaning of the number ranks and none for the Ten and the court ranks", async () => {
      await expect(
        database.repository(CardRank).findOneByOrFail({ name: "Ace" }),
      ).resolves.toMatchObject({
        meaning: "Leadership, independence, pioneering",
      });
      await expect(
        database.repository(CardRank).findOneByOrFail({ name: "Nine" }),
      ).resolves.toMatchObject({
        meaning: "Completion, humanitarianism, universal love",
      });
      await expect(
        database.repository(CardRank).findOneByOrFail({ name: "Ten" }),
      ).resolves.toMatchObject({ meaning: null });
      await expect(
        database.repository(CardRank).findOneByOrFail({ name: "King" }),
      ).resolves.toMatchObject({ meaning: null });
    });

    it("gives the decks their Latin name, emoji and meaning", async () => {
      const decks = await database
        .repository(CardDeck)
        .find({ order: { name: "ASC" } });

      expect(
        decks.map(({ emoji, latinName, meaning, name }) => [
          name,
          latinName,
          emoji,
          meaning,
        ]),
      ).toStrictEqual([
        ["Lenormand", "Lenormandus", "🃏", "Practical"],
        ["Tarot", "Tarocus", "🎴", "Mystical"],
      ]);
    });

    it("keeps a suit's full link, and none for the major arcana and playing-card suits", async () => {
      await expect(
        database.repository(CardSuit).findOneByOrFail({ name: "Wands" }),
      ).resolves.toMatchObject({
        link: "https://labyrinthos.co/blogs/tarot-card-meanings-list/the-suit-of-wands-tarot-card-meanings",
      });
      await expect(
        database.repository(CardSuit).findOneByOrFail({ name: "Major Arcana" }),
      ).resolves.toMatchObject({ link: null });
      await expect(
        database.repository(PlayingCardSuit).findOneByOrFail({ name: "Clubs" }),
      ).resolves.toMatchObject({ link: null });
    });
  });

  describe("the decans", () => {
    it.each(DECANS)(
      "makes %s a third of %s, ruled by %s, at position %s",
      async (name, sign, planet, position) => {
        const decan = await database.repository(Decan).findOneOrFail({
          relations: { planet: { subject: true }, sign: { subject: true } },
          where: { name },
        });

        expect([
          decan.sign.subject.name,
          decan.planet.subject.name,
          decan.position,
        ]).toStrictEqual([sign, planet, position]);
      },
    );

    it("gives each of the twelve signs three decans, in positions 1 to 3", async () => {
      const decans = await database
        .repository(Decan)
        .find({ relations: { sign: { subject: true } } });
      const positionsBySign = new Map<string, number[]>();

      for (const { position, sign } of decans) {
        positionsBySign.set(sign.subject.name, [
          ...(positionsBySign.get(sign.subject.name) ?? []),
          position,
        ]);
      }

      expect(positionsBySign.size).toBe(12);
      expect(positionsBySign.has("Ophiuchus")).toBe(false);

      for (const positions of positionsBySign.values()) {
        expect(positions.toSorted()).toStrictEqual([1, 2, 3]);
      }
    });

    it("rejects a position outside 1 to 3 and a second decan at the same position of a sign", async () => {
      await expect(
        database
          .repository(Decan)
          .update({ name: "Second Decan of Aries" }, { position: 4 }),
      ).rejects.toMatchObject({ driverError: { code: CHECK_VIOLATION_CODE } });
      await expect(
        database
          .repository(Decan)
          .update({ name: "Second Decan of Aries" }, { position: 0 }),
      ).rejects.toMatchObject({ driverError: { code: CHECK_VIOLATION_CODE } });
      await expect(
        database
          .repository(Decan)
          .update({ name: "Second Decan of Aries" }, { position: 1 }),
      ).rejects.toMatchObject({ driverError: { code: UNIQUE_VIOLATION_CODE } });
    });
  });

  describe("the tarot cards", () => {
    it.each(TAROT_CARDS)(
      "gives %s the suit %s, rank %s, element %s, modality %s, polarity %s and the %s chakra",
      async (name, suit, rank, element, modality, polarity, chakraRole) => {
        const card = await tarotCardNamed(name);

        expect([
          card.deck.name,
          card.suit.name,
          card.cardRank?.name ?? null,
          card.element.subject.name,
          card.modality.subject.name,
          card.polarity.subject.name,
          card.chakra.subject.name,
        ]).toStrictEqual([
          "Tarot",
          suit,
          rank,
          element,
          modality,
          polarity,
          CHAKRA_BY_ROLE[chakraRole],
        ]);
      },
    );

    it("orders the major arcana 0 to 21 and the minors 22 to 77, with the Python names", async () => {
      const subjects = await database.repository(Subject).find({
        order: { rank: "ASC" },
        where: { category: { slug: "tarot-card" } },
      });

      expect(subjects.map(({ rank }) => rank)).toStrictEqual(
        Array.from({ length: 78 }, (_unused, index) => index),
      );
      expect(subjects[0]?.name).toBe("The Fool");
      expect(subjects[20]?.name).toBe("Judgment");
      expect(subjects[22]?.name).toBe("The Ace of Wands");
      expect(subjects[77]?.name).toBe("The King of Pentacles");
    });

    it("keeps the emoji, Latin name, meaning and link, variation selectors and joiners included", async () => {
      await expect(tarotCardNamed("The Fool")).resolves.toMatchObject({
        latinName: "Nugator",
        subject: {
          emoji: "🧍",
          link: "https://labyrinthos.co/blogs/tarot-card-meanings-list/the-fool-meaning-major-arcana-tarot-card-meanings",
          meaning:
            "Upright: innocence, new beginnings, free spirit Reversed: recklessness, taken advantage of, inconsideration",
        },
      });

      const lovers = await tarotCardNamed("The Lovers");
      const wheel = await tarotCardNamed("Wheel of Fortune");
      const aceOfWands = await tarotCardNamed("The Ace of Wands");
      const tenOfCups = await tarotCardNamed("The Ten of Cups");
      const aceOfSwords = await tarotCardNamed("The Ace of Swords");

      expect(lovers.subject.emoji).toBe("\u{1F469}‍❤️‍\u{1F468}");
      expect(wheel.subject.emoji).toBe("☸️");
      expect(aceOfWands.subject.emoji).toBe("1️⃣");
      expect(tenOfCups.subject.emoji).toBe("\u{1F51F}");
      expect(tenOfCups.latinName).toBe("Decem");
      expect(aceOfSwords.subject.link).toBe(
        "https://labyrinthos.co/blogs/tarot-card-meanings-list/ace-of-Swords-meaning-tarot-card-meanings",
      );
      expect(aceOfWands.latinName).toBe("Solus");
    });

    it("uses the corrected Latin ranks on the pips", async () => {
      await expect(
        tarotCardNamed("The Four of Pentacles"),
      ).resolves.toMatchObject({ latinName: "Quattuor" });
      await expect(
        tarotCardNamed("The Eight of Swords"),
      ).resolves.toMatchObject({ latinName: "Octo" });
      await expect(tarotCardNamed("The Nine of Cups")).resolves.toMatchObject({
        latinName: "Novem",
      });
    });
  });

  describe("the major arcana and their Hebrew letters", () => {
    it.each(MAJOR_ARCANA)(
      "links %s to %s, whose class governs the %s %s",
      async (name, letterName, kind, governed) => {
        const card = await tarotCardNamed(name);
        const letter = card.hebrewLetter;
        const governedRow =
          kind === "element"
            ? letter?.element
            : kind === "planet"
              ? letter?.planet
              : letter?.sign;

        expect(letter).toMatchObject({ governs: kind });
        expect(governedRow?.subject.name).toBe(governed);
        expect(card.cardRank).toBeNull();
        expect(card.decan).toBeNull();
        expect(card.sign).toBeNull();
        expect(card.planet).toBeNull();

        expect(letter?.subject.name).toBe(letterName);
      },
    );

    it("derives the element, planet and sign of a mother, a double and a simple letter through the letter", async () => {
      const fool = await tarotCardNamed("The Fool");
      const magician = await tarotCardNamed("The Magician");
      const emperor = await tarotCardNamed("The Emperor");

      expect(fool.hebrewLetter?.letterClass.name).toBe("Mother");
      expect(fool.hebrewLetter?.element?.subject.name).toBe("Air");
      expect(magician.hebrewLetter?.letterClass.name).toBe("Double");
      expect(magician.hebrewLetter?.planet?.subject.name).toBe("Mercury");
      expect(emperor.hebrewLetter?.letterClass.name).toBe("Simple");
      expect(emperor.hebrewLetter?.sign?.subject.name).toBe("Aries");
    });

    it("maps the Fool to Aleph and stores no outer-planet sign or planet on it", async () => {
      const fool = await tarotCardNamed("The Fool");
      const aleph = await subjectNamed("hebrew-letter", "Aleph");
      const [foolRow]: {
        letter_subject_id: string;
        planet_id: null | string;
        sign_id: null | string;
      }[] = await database.dataSource.query(
        `SELECT l.subject_id AS letter_subject_id, t.planet_id, t.sign_id FROM "${SCHEMA_NAME}"."tarot_cards" t JOIN "${SCHEMA_NAME}"."hebrew_letters" l ON l.id = t.hebrew_letter_id WHERE t.id = '${fool.id}'`,
      );

      expect(foolRow).toStrictEqual({
        letter_subject_id: aleph.id,
        planet_id: null,
        sign_id: null,
      });
      expect(fool.hebrewLetter?.planet).toBeNull();
      expect(fool.hebrewLetter?.sign).toBeNull();
      expect(fool.element.subject.name).toBe("Air");
    });

    it("gives every major arcana a different letter", async () => {
      const cards = await database.repository(TarotCard).find({
        relations: { hebrewLetter: true },
        where: { suit: { name: "Major Arcana" } },
      });

      expect(
        new Set(cards.map(({ hebrewLetter }) => hebrewLetter?.id)).size,
      ).toBe(22);
    });
  });

  describe("the pip cards and their decans", () => {
    it.each(PIP_CARDS)(
      "puts %s in the decan %s, which is a third of %s ruled by %s",
      async (name, decanName, sign, planet) => {
        const card = await tarotCardNamed(name);

        expect([
          card.decan?.name,
          card.decan?.sign.subject.name,
          card.decan?.planet.subject.name,
        ]).toStrictEqual([decanName, sign, planet]);
        expect(card.sign).toBeNull();
        expect(card.planet).toBeNull();
        expect(card.hebrewLetter).toBeNull();
      },
    );

    it("gives each decan exactly one pip card", async () => {
      const cards = await database
        .repository(TarotCard)
        .find({ relations: { decan: true } });
      const decanIds = cards.flatMap(({ decan }) => (decan ? [decan.id] : []));

      expect(decanIds).toHaveLength(36);
      expect(new Set(decanIds).size).toBe(36);
    });
  });

  describe("the ace and court cards", () => {
    it.each(ACE_AND_COURT_CARDS)(
      "gives %s its own sign %s and planet %s",
      async (name, sign, planet) => {
        const card = await tarotCardNamed(name);

        expect([
          card.sign?.subject.name,
          card.planet?.subject.name,
        ]).toStrictEqual([sign, planet]);
        expect(card.decan).toBeNull();
        expect(card.hebrewLetter).toBeNull();
      },
    );
  });

  describe("what a card derives by join", () => {
    it("reaches the tone through the chakra for every tarot and Lenormand card", async () => {
      const tarotCards = await database
        .repository(TarotCard)
        .find({ relations: CARD_RELATIONS });
      const lenormandCards = await database
        .repository(LenormandCard)
        .find({ relations: CARD_RELATIONS });

      for (const { chakra } of [...tarotCards, ...lenormandCards]) {
        expect(chakra.solfeggio.subject.name).toBe(
          TONE_BY_CHAKRA[chakra.subject.name],
        );
      }

      expect(tarotCards.length + lenormandCards.length).toBe(116);
    });

    it("reaches the season, time of day, direction and world through the element for every card", async () => {
      const tarotCards = await database
        .repository(TarotCard)
        .find({ relations: CARD_RELATIONS });
      const lenormandCards = await database
        .repository(LenormandCard)
        .find({ relations: CARD_RELATIONS });

      expect(tarotCards).toHaveLength(78);
      expect(lenormandCards).toHaveLength(38);

      for (const { element } of [...tarotCards, ...lenormandCards]) {
        expect([
          element.season?.name,
          element.timeOfDay?.name,
          element.direction?.name,
          element.world?.subject.name,
        ]).toStrictEqual(ELEMENT_ATTRIBUTES[element.subject.name]);
      }
    });

    it("reaches the element of a minor card's suit and the Sefirah of its rank, apart from the card's own element", async () => {
      const pageOfWands = await tarotCardNamed("The Page of Wands");

      expect(pageOfWands.suit.element?.subject.name).toBe("Fire");
      expect(pageOfWands.element.subject.name).toBe("Earth");
      expect(pageOfWands.cardRank?.name).toBe("Page");
      expect(pageOfWands.cardRank?.sefirah.subject.name).toBe(
        "Malkuth (Kingdom)",
      );
    });
  });

  describe("the Lenormand cards", () => {
    it.each(LENORMAND_CARDS)(
      "gives %s the playing card %s %s, Sefirah %s, sign %s, ruler %s, element %s, modality %s, polarity %s and the %s chakra",
      async (
        name,
        playingCardSuit,
        rank,
        sefirah,
        sign,
        ruler,
        element,
        modality,
        polarity,
        chakraRole,
      ) => {
        const card = await lenormandCardNamed(name);

        expect([
          card.deck.name,
          card.playingCardSuit.name,
          card.cardRank.name,
          card.sefirah.subject.name,
          card.sign?.subject.name ?? null,
          card.planet?.subject.name ?? card.asteroid?.subject.name,
          card.element.subject.name,
          card.modality.subject.name,
          card.polarity.subject.name,
          card.chakra.subject.name,
        ]).toStrictEqual([
          "Lenormand",
          playingCardSuit,
          rank,
          sefirah,
          sign,
          ruler,
          element,
          modality,
          polarity,
          CHAKRA_BY_ROLE[chakraRole],
        ]);
        expect(card.planet === null || card.asteroid === null).toBe(true);
      },
    );

    it("keeps the Python names and order, with the Crossroads for the workbook's Way", async () => {
      const subjects = await database.repository(Subject).find({
        order: { rank: "ASC" },
        where: { category: { slug: "lenormand" } },
      });

      expect(subjects.map(({ rank }) => rank)).toStrictEqual(
        Array.from({ length: 38 }, (_unused, index) => index + 1),
      );
      expect(subjects[21]?.name).toBe("Crossroads");
      expect(subjects[27]?.name).toBe("Man");
      expect(subjects[28]?.name).toBe("Gentleman");
      expect(subjects.some(({ name }) => name === "Way")).toBe(false);
    });

    it("gives the Cross no sign and Lilith for its ruler, and the Mice and the Lily Chiron", async () => {
      const cross = await lenormandCardNamed("Cross");
      const mice = await lenormandCardNamed("Mice");
      const lily = await lenormandCardNamed("Lily");
      const whip = await lenormandCardNamed("Whip");

      expect([
        cross.sign,
        cross.planet,
        cross.asteroid?.subject.name,
      ]).toStrictEqual([null, null, "Lilith"]);
      expect([mice.planet, mice.asteroid?.subject.name]).toStrictEqual([
        null,
        "Chiron",
      ]);
      expect([lily.planet, lily.asteroid?.subject.name]).toStrictEqual([
        null,
        "Chiron",
      ]);
      expect([
        whip.sign?.subject.name,
        whip.asteroid?.subject.name,
      ]).toStrictEqual(["Scorpio", "Lilith"]);
    });

    it("gives the Man and the Gentleman, and the Woman and the Lady, the same playing card and opposite polarity", async () => {
      const man = await lenormandCardNamed("Man");
      const gentleman = await lenormandCardNamed("Gentleman");
      const woman = await lenormandCardNamed("Woman");
      const lady = await lenormandCardNamed("Lady");

      expect([man.playingCardSuit.name, man.cardRank.name]).toStrictEqual([
        "Hearts",
        "Ace",
      ]);
      expect([
        gentleman.playingCardSuit.name,
        gentleman.cardRank.name,
      ]).toStrictEqual(["Hearts", "Ace"]);
      expect(man.polarity.subject.name).toBe("Positive");
      expect(gentleman.polarity.subject.name).toBe("Negative");
      expect(woman.polarity.subject.name).toBe("Positive");
      expect(lady.polarity.subject.name).toBe("Negative");
      expect(man.latinName).toBe(gentleman.latinName);
    });

    it("reaches the tarot suit and its element through the playing-card suit", async () => {
      const rider = await lenormandCardNamed("Rider");
      const clover = await lenormandCardNamed("Clover");
      const ship = await lenormandCardNamed("Ship");
      const lily = await lenormandCardNamed("Lily");
      const bear = await lenormandCardNamed("Bear");

      expect(rider.playingCardSuit.tarotSuit.name).toBe("Wands");
      expect(rider.playingCardSuit.tarotSuit.element?.subject.name).toBe(
        "Fire",
      );
      expect(clover.playingCardSuit.tarotSuit.name).toBe("Swords");
      expect(ship.playingCardSuit.tarotSuit.name).toBe("Pentacles");
      expect(lily.playingCardSuit.tarotSuit.name).toBe("Pentacles");
      expect(bear.playingCardSuit.tarotSuit.name).toBe("Cups");
      expect(bear.playingCardSuit.tarotSuit.element?.subject.name).toBe(
        "Water",
      );
    });

    it("keeps the emoji, Latin name, meaning and link, variation selectors and joiners included", async () => {
      const clouds = await lenormandCardNamed("Clouds");
      const gentleman = await lenormandCardNamed("Gentleman");
      const cross = await lenormandCardNamed("Cross");
      const anchor = await lenormandCardNamed("Anchor");
      const crossroads = await lenormandCardNamed("Crossroads");

      expect(clouds.subject.emoji).toBe("☁️");
      expect(clouds.latinName).toBe("Nubes");
      expect(gentleman.subject.emoji).toBe("\u{1F935}‍♂️");
      expect(cross.subject.emoji).toBe("✝️");
      expect(cross.latinName).toBe("Crucifix");
      expect(anchor.subject.emoji).toBe("⚓️");
      expect(crossroads.latinName).toBe("Via");
      expect(crossroads.subject.meaning).toBe(
        "Choices, Many Opportunities, Travel, Separation, Hesitation, Decisions",
      );
      expect(crossroads.subject.link).toBe(
        "https://labyrinthos.co/blogs/lenormand-cards/the-crossroad-lenormand-card-meaning-and-combinations",
      );
    });
  });

  describe("the constraints", () => {
    it("rejects a major arcana with a rank or a decan, or without a letter", async () => {
      const aceRank = await lookupId("card_ranks", "Ace");
      const decan = await lookupId("decans", "First Decan of Aries");

      await expect(
        failureOf(
          `UPDATE "${SCHEMA_NAME}"."tarot_cards" SET card_rank_id = '${aceRank}' WHERE id = '${await typedRowId("tarot_cards", "The Fool")}'`,
        ),
      ).resolves.toMatchObject({
        driverError: { code: CHECK_VIOLATION_CODE },
      });
      await expect(
        failureOf(
          `UPDATE "${SCHEMA_NAME}"."tarot_cards" SET decan_id = '${decan}' WHERE id = '${await typedRowId("tarot_cards", "The Fool")}'`,
        ),
      ).resolves.toMatchObject({
        driverError: { code: CHECK_VIOLATION_CODE },
      });
      await expect(
        failureOf(
          `UPDATE "${SCHEMA_NAME}"."tarot_cards" SET hebrew_letter_id = NULL WHERE id = '${await typedRowId("tarot_cards", "The Fool")}'`,
        ),
      ).resolves.toMatchObject({
        driverError: { code: CHECK_VIOLATION_CODE },
      });
    });

    it("rejects a pip card that also carries its own sign, and an ace without a planet", async () => {
      const aries = await typedRowId("astrology_signs", "Aries");

      await expect(
        failureOf(
          `UPDATE "${SCHEMA_NAME}"."tarot_cards" SET sign_id = '${aries}' WHERE id = '${await typedRowId("tarot_cards", "The Two of Wands")}'`,
        ),
      ).resolves.toMatchObject({
        driverError: { code: CHECK_VIOLATION_CODE },
      });
      await expect(
        failureOf(
          `UPDATE "${SCHEMA_NAME}"."tarot_cards" SET planet_id = NULL WHERE id = '${await typedRowId("tarot_cards", "The Ace of Wands")}'`,
        ),
      ).resolves.toMatchObject({
        driverError: { code: CHECK_VIOLATION_CODE },
      });
    });

    it("rejects a decan, a letter or a suit and rank that another card already has", async () => {
      await expect(
        failureOf(
          `UPDATE "${SCHEMA_NAME}"."tarot_cards" SET decan_id = (SELECT decan_id FROM "${SCHEMA_NAME}"."tarot_cards" WHERE id = '${await typedRowId("tarot_cards", "The Two of Wands")}') WHERE id = '${await typedRowId("tarot_cards", "The Three of Wands")}'`,
        ),
      ).resolves.toMatchObject({
        driverError: { code: UNIQUE_VIOLATION_CODE },
      });
      await expect(
        failureOf(
          `UPDATE "${SCHEMA_NAME}"."tarot_cards" SET hebrew_letter_id = (SELECT hebrew_letter_id FROM "${SCHEMA_NAME}"."tarot_cards" WHERE id = '${await typedRowId("tarot_cards", "The Fool")}') WHERE id = '${await typedRowId("tarot_cards", "The Magician")}'`,
        ),
      ).resolves.toMatchObject({
        driverError: { code: UNIQUE_VIOLATION_CODE },
      });
      await expect(
        failureOf(
          `UPDATE "${SCHEMA_NAME}"."tarot_cards" SET suit_id = '${await lookupId("card_suits", "Wands")}' WHERE id = '${await typedRowId("tarot_cards", "The Two of Cups")}'`,
        ),
      ).resolves.toMatchObject({
        driverError: { code: UNIQUE_VIOLATION_CODE },
      });
    });

    it("rejects a Lenormand card with both a planet and an asteroid", async () => {
      const chiron = await typedRowId("astrology_asteroids", "Chiron");

      await expect(
        failureOf(
          `UPDATE "${SCHEMA_NAME}"."lenormand_cards" SET asteroid_id = '${chiron}' WHERE id = '${await typedRowId("lenormand_cards", "Rider")}'`,
        ),
      ).resolves.toMatchObject({
        driverError: { code: CHECK_VIOLATION_CODE },
      });
    });

    it("refuses to delete a lookup that a card still uses", async () => {
      await expect(
        database.repository(CardSuit).delete({ name: "Wands" }),
      ).rejects.toMatchObject({
        driverError: { code: RESTRICT_VIOLATION_CODE },
      });
      await expect(
        database.repository(CardRank).delete({ name: "Ace" }),
      ).rejects.toMatchObject({
        driverError: { code: RESTRICT_VIOLATION_CODE },
      });
      await expect(
        database.repository(Decan).delete({ name: "First Decan of Aries" }),
      ).rejects.toMatchObject({
        driverError: { code: RESTRICT_VIOLATION_CODE },
      });
      await expect(
        database.repository(PlayingCardSuit).delete({ name: "Hearts" }),
      ).rejects.toMatchObject({
        driverError: { code: RESTRICT_VIOLATION_CODE },
      });
    });

    it("allows one typed row per subject", async () => {
      const error = await failureOf(
        `INSERT INTO "${SCHEMA_NAME}"."lenormand_cards" (subject_id, latin_name, deck_id, element_id, modality_id, polarity_id, chakra_id, card_rank_id, playing_card_suit_id, sefirah_id) SELECT subject_id, latin_name, deck_id, element_id, modality_id, polarity_id, chakra_id, card_rank_id, playing_card_suit_id, sefirah_id FROM "${SCHEMA_NAME}"."lenormand_cards" WHERE id = '${await typedRowId("lenormand_cards", "Rider")}'`,
      );

      expect(error).toMatchObject({
        driverError: { code: UNIQUE_VIOLATION_CODE },
      });
    });
  });

  describe("typed rows", () => {
    it("deletes a typed row with its subject, and seeding restores it", async () => {
      const rider = await subjectNamed("lenormand", "Rider");

      await database.repository(Subject).delete({ id: rider.id });

      await expect(database.repository(LenormandCard).count()).resolves.toBe(
        37,
      );

      await seedAll();

      await expect(database.repository(LenormandCard).count()).resolves.toBe(
        38,
      );
      await expect(lenormandCardNamed("Rider")).resolves.toMatchObject({
        latinName: "Eques",
      });
    });
  });
});
