import { Injectable } from "@nestjs/common";

import { AstrologyAsteroid } from "../astrology/modules/astrology-asteroid/astrology-asteroid.entity";
import { AstrologyPlanet } from "../astrology/modules/astrology-planet/astrology-planet.entity";
import { AstrologySign } from "../astrology/modules/astrology-sign/astrology-sign.entity";
import { Modality } from "../astrology/modules/modality/modality.entity";
import { Polarity } from "../astrology/modules/polarity/polarity.entity";
import { Element } from "../element/modules/element/element.entity";
import { Chakra } from "../kabbalah/modules/chakra/chakra.entity";
import { HebrewLetter } from "../kabbalah/modules/hebrew-letter/hebrew-letter.entity";
import { Sefirah } from "../kabbalah/modules/sefirah/sefirah.entity";
import { SubjectService } from "../subject/subject.service";
import { linkedRow, requireRow } from "../subject/subject.utilities";

import {
  CARD_DECK_SEEDS,
  CARD_RANK_SEEDS,
  CARD_SUIT_SEEDS,
  PLAYING_CARD_SUIT_SEEDS,
} from "./card.constants";
import { CardDeck } from "./modules/card-deck/card-deck.entity";
import { CardRank } from "./modules/card-rank/card-rank.entity";
import { CardSuit } from "./modules/card-suit/card-suit.entity";
import { DECAN_SEEDS } from "./modules/decan/decan.constants";
import { Decan } from "./modules/decan/decan.entity";
import { LENORMAND_CARD_SEEDS } from "./modules/lenormand-card/lenormand-card.constants";
import { LenormandCard } from "./modules/lenormand-card/lenormand-card.entity";
import { PlayingCardSuit } from "./modules/playing-card-suit/playing-card-suit.entity";
import { SIGN_DECAN_SEEDS } from "./modules/sign-decan/sign-decan.constants";
import { SignDecan } from "./modules/sign-decan/sign-decan.entity";
import { TAROT_CARD_SEEDS } from "./modules/tarot-card/tarot-card.constants";
import { TarotCard } from "./modules/tarot-card/tarot-card.entity";

import type { SeedingService } from "../database/database.types";
import type { CardLinks, CardLookups } from "./card.types";
import type { EntityManager } from "typeorm";

/**
 * Seeds the tarot and Lenormand cards with their lookups, decans and sign
 * decans. It runs after the element, astrology and kabbalah seeds, reads their
 * rows by name, and never imports their modules. Rows link backwards: lookups,
 * decans, sign decans, then the card tables.
 */
@Injectable()
export class CardService implements SeedingService {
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
    const deck = requireRow(lookups.decks, "Lenormand");

    await this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => ({
          asteroid: linkedRow(links.asteroids, seed.asteroid),
          cardRank: requireRow(lookups.ranks, seed.cardRank),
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
          sefirah: requireRow(links.sefirot, seed.sefirah),
          sign: linkedRow(links.signs, seed.sign),
        }),
        entity: LenormandCard,
      },
      LENORMAND_CARD_SEEDS,
    );
  }

  /** Seeds the four lookups, the decans and the sign decans, each linking only to earlier rows. */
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
    const signDecans = await this.seedSignDecans(entityManager, links);

    return { decks, playingCardSuits, ranks, signDecans, suits };
  }

  /** Seeds the three decans, then the 36 sign decans with their decan, sign and ruling planet. */
  private async seedSignDecans(
    entityManager: EntityManager,
    links: CardLinks,
  ): Promise<ReadonlyMap<string, SignDecan>> {
    const decans = await this.subjectService.seedSubjects(
      entityManager,
      { entity: Decan },
      DECAN_SEEDS,
    );

    return await this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => ({
          decan: requireRow(decans, seed.decan),
          planet: requireRow(links.planets, seed.planet),
          sign: requireRow(links.signs, seed.sign),
        }),
        entity: SignDecan,
      },
      SIGN_DECAN_SEEDS,
    );
  }

  /** Seeds the tarot subjects with their suit, rank, letter, decan or own sign and planet, and element, modality, polarity and chakra. */
  private async seedTarotCards(
    entityManager: EntityManager,
    links: CardLinks,
    lookups: CardLookups,
  ): Promise<void> {
    const deck = requireRow(lookups.decks, "Tarot");

    await this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => ({
          cardRank: linkedRow(lookups.ranks, seed.cardRank),
          chakra: requireRow(links.chakras, seed.chakra),

          deck,
          element: requireRow(links.elements, seed.element),
          hebrewLetter: linkedRow(links.hebrewLetters, seed.hebrewLetter),
          latinName: seed.latinName,
          modality: requireRow(links.modalities, seed.modality),
          planet: linkedRow(links.planets, seed.planet),
          polarity: requireRow(links.polarities, seed.polarity),
          sign: linkedRow(links.signs, seed.sign),
          signDecan: linkedRow(lookups.signDecans, seed.signDecan),
          suit: requireRow(lookups.suits, seed.suit),
        }),
        entity: TarotCard,
      },
      TAROT_CARD_SEEDS,
    );
  }

  // 🌎 Public Methods

  /**
   * Loads the card subjects and lookups in the caller's
   * transaction, after the element, astrology and kabbalah seeds. Idempotent;
   * never deletes.
   */
  public async seed(entityManager: EntityManager): Promise<void> {
    const links: CardLinks = {
      asteroids: await this.subjectService.loadSubjects(
        entityManager,
        AstrologyAsteroid,
      ),
      chakras: await this.subjectService.loadSubjects(entityManager, Chakra),
      elements: await this.subjectService.loadSubjects(entityManager, Element),
      hebrewLetters: await this.subjectService.loadSubjects(
        entityManager,
        HebrewLetter,
      ),
      modalities: await this.subjectService.loadSubjects(
        entityManager,
        Modality,
      ),
      planets: await this.subjectService.loadSubjects(
        entityManager,
        AstrologyPlanet,
      ),
      polarities: await this.subjectService.loadSubjects(
        entityManager,
        Polarity,
      ),
      sefirot: await this.subjectService.loadSubjects(entityManager, Sefirah),
      signs: await this.subjectService.loadSubjects(
        entityManager,
        AstrologySign,
      ),
    };
    const lookups = await this.seedLookups(entityManager, links);

    await this.seedTarotCards(entityManager, links, lookups);
    await this.seedLenormandCards(entityManager, links, lookups);
  }
}
