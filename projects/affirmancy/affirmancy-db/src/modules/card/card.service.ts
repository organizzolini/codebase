import { Injectable } from "@nestjs/common";

import { AstrologyAsteroid } from "../astrology/astrology-asteroid.entity";
import { AstrologyPlanet } from "../astrology/astrology-planet.entity";
import { AstrologySign } from "../astrology/astrology-sign.entity";
import { Modality } from "../astrology/modality.entity";
import { Polarity } from "../astrology/polarity.entity";
import { Element } from "../element/element.entity";
import { Chakra } from "../kabbalah/chakra.entity";
import { HebrewLetter } from "../kabbalah/hebrew-letter.entity";
import { Sefirah } from "../kabbalah/sefirah.entity";
import { SubjectService } from "../subject/subject.service";
import { linkedRow, requireRow } from "../subject/subject.utilities";

import { CardDeck } from "./card-deck.entity";
import { CardRank } from "./card-rank.entity";
import { CardSuit } from "./card-suit.entity";
import {
  CARD_DECK_SEEDS,
  CARD_RANK_SEEDS,
  CARD_SUIT_SEEDS,
  DECAN_SEEDS,
  PLAYING_CARD_SUIT_SEEDS,
} from "./card.constants";
import { Decan } from "./decan.entity";
import { LENORMAND_CARD_SEEDS } from "./lenormand-card.constants";
import { LenormandCard } from "./lenormand-card.entity";
import { PlayingCardSuit } from "./playing-card-suit.entity";
import { TAROT_CARD_SEEDS } from "./tarot-card.constants";
import { TarotCard } from "./tarot-card.entity";

import type { CardLinks, CardLookups } from "./card.types";
import type { EntityManager } from "typeorm";

/**
 * Seeds the tarot and Lenormand card subjects with their lookups (deck, suit,
 * playing-card suit, rank and decan). It runs after `ElementService.seed`,
 * `AstrologyService.seed` and `KabbalahService.seed`, whose rows it reads by
 * name with `SubjectService.loadDetails`, and never imports their modules. The
 * lookups link backwards in this order: suit (to an element), playing-card suit
 * (to a suit), rank (to a Sefirah), decan (to a sign and a planet), then the
 * two card tables.
 */
@Injectable()
export class CardService {
  // 🏗 Dependency Injection

  constructor(private readonly subjectService: SubjectService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Seeds the Lenormand subjects with their playing card, ruler, Sefirah and element, modality, polarity and chakra. */
  private async seedLenormandCards(
    entityManager: EntityManager,
    links: CardLinks,
    lookups: CardLookups,
  ): Promise<void> {
    const subjects = await this.subjectService.seedSubjects(
      entityManager,
      "lenormand",
      LENORMAND_CARD_SEEDS,
    );
    const deck = requireRow(lookups.decks, "Lenormand");

    for (const seed of LENORMAND_CARD_SEEDS) {
      await this.subjectService.seedDetail(entityManager, {
        entity: LenormandCard,
        subject: requireRow(subjects, seed.name),
        values: {
          asteroid: linkedRow(links.asteroids, seed.asteroid),
          chakra: requireRow(links.chakras, seed.chakra),
          deck,
          element: requireRow(links.elements, seed.element),
          latinName: seed.latinName,
          modality: requireRow(links.modalities, seed.modality),
          planet: linkedRow(links.planets, seed.planet),
          playingCardSuit: requireRow(
            lookups.playingCardSuits,
            seed.playingCardSuit,
          ),
          polarity: requireRow(links.polarities, seed.polarity),
          rank: requireRow(lookups.ranks, seed.rank),
          sefirah: requireRow(links.sefirot, seed.sefirah),
          sign: linkedRow(links.signs, seed.sign),
        },
      });
    }
  }

  /** Seeds the five lookups, each linking only to rows of earlier modules or earlier lookups. */
  private async seedLookups(
    entityManager: EntityManager,
    links: CardLinks,
  ): Promise<CardLookups> {
    const decks = await this.subjectService.seedLookups(
      entityManager,
      CardDeck,
      CARD_DECK_SEEDS.map(({ latinName, ...seed }) => ({
        ...seed,
        columns: { latinName },
      })),
    );
    const suits = await this.subjectService.seedLookups(
      entityManager,
      CardSuit,
      CARD_SUIT_SEEDS.map(({ element, latinName, ...seed }) => ({
        ...seed,
        columns: { element: linkedRow(links.elements, element), latinName },
      })),
    );
    const playingCardSuits = await this.subjectService.seedLookups(
      entityManager,
      PlayingCardSuit,
      PLAYING_CARD_SUIT_SEEDS.map(({ latinName, tarotSuit, ...seed }) => ({
        ...seed,
        columns: { latinName, tarotSuit: requireRow(suits, tarotSuit) },
      })),
    );
    const ranks = await this.subjectService.seedLookups(
      entityManager,
      CardRank,
      CARD_RANK_SEEDS.map(({ latinName, numeral, sefirah, ...seed }) => ({
        ...seed,
        columns: {
          latinName,
          numeral,
          sefirah: requireRow(links.sefirot, sefirah),
        },
      })),
    );
    const decans = await this.subjectService.seedLookups(
      entityManager,
      Decan,
      DECAN_SEEDS.map(({ planet, position, sign, ...seed }) => ({
        ...seed,
        columns: {
          planet: requireRow(links.planets, planet),
          position,
          sign: requireRow(links.signs, sign),
        },
      })),
    );

    return { decans, decks, playingCardSuits, ranks, suits };
  }

  /** Seeds the tarot subjects with their suit, rank, letter, decan or own sign and planet, and element, modality, polarity and chakra. */
  private async seedTarotCards(
    entityManager: EntityManager,
    links: CardLinks,
    lookups: CardLookups,
  ): Promise<void> {
    const subjects = await this.subjectService.seedSubjects(
      entityManager,
      "tarot-card",
      TAROT_CARD_SEEDS,
    );
    const deck = requireRow(lookups.decks, "Tarot");

    for (const seed of TAROT_CARD_SEEDS) {
      await this.subjectService.seedDetail(entityManager, {
        entity: TarotCard,
        subject: requireRow(subjects, seed.name),
        values: {
          chakra: requireRow(links.chakras, seed.chakra),
          decan: linkedRow(lookups.decans, seed.decan),
          deck,
          element: requireRow(links.elements, seed.element),
          hebrewLetter: linkedRow(links.hebrewLetters, seed.hebrewLetter),
          latinName: seed.latinName,
          modality: requireRow(links.modalities, seed.modality),
          planet: linkedRow(links.planets, seed.planet),
          polarity: requireRow(links.polarities, seed.polarity),
          rank: linkedRow(lookups.ranks, seed.rank),
          sign: linkedRow(links.signs, seed.sign),
          suit: requireRow(lookups.suits, seed.suit),
        },
      });
    }
  }

  // 🌎 Public Methods

  /**
   * Loads the tarot and Lenormand subjects with their typed rows and lookups
   * through `entityManager`, which the caller runs in a transaction, after
   * `SubjectService.seed`, `ElementService.seed`, `AstrologyService.seed` and
   * `KabbalahService.seed`. Idempotent: it adds and updates, and never deletes.
   */
  public async seed(entityManager: EntityManager): Promise<void> {
    const links: CardLinks = {
      asteroids: await this.subjectService.loadDetails(
        entityManager,
        AstrologyAsteroid,
      ),
      chakras: await this.subjectService.loadDetails(entityManager, Chakra),
      elements: await this.subjectService.loadDetails(entityManager, Element),
      hebrewLetters: await this.subjectService.loadDetails(
        entityManager,
        HebrewLetter,
      ),
      modalities: await this.subjectService.loadDetails(
        entityManager,
        Modality,
      ),
      planets: await this.subjectService.loadDetails(
        entityManager,
        AstrologyPlanet,
      ),
      polarities: await this.subjectService.loadDetails(
        entityManager,
        Polarity,
      ),
      sefirot: await this.subjectService.loadDetails(entityManager, Sefirah),
      signs: await this.subjectService.loadDetails(
        entityManager,
        AstrologySign,
      ),
    };
    const lookups = await this.seedLookups(entityManager, links);

    await this.seedTarotCards(entityManager, links, lookups);
    await this.seedLenormandCards(entityManager, links, lookups);
  }
}
