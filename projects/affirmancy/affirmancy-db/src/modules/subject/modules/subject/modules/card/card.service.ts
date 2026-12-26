import { Injectable } from "@nestjs/common";

import { SubjectService } from "../../../../subject.service";
import { AstrologyAsteroid } from "../astrology/modules/astrology-asteroid/astrology-asteroid.entities";
import { AstrologyPlanet } from "../astrology/modules/astrology-planet/astrology-planet.entities";
import { AstrologySign } from "../astrology/modules/astrology-sign/astrology-sign.entities";
import { AstrologySignDecan } from "../astrology/modules/astrology-sign/modules/astrology-sign-decan/astrology-sign-decan.entities";
import { Modality } from "../astrology/modules/astrology-sign/modules/modality/modality.entities";
import { Polarity } from "../astrology/modules/astrology-sign/modules/polarity/polarity.entities";
import { Chakra } from "../body/modules/chakra/chakra.entities";
import { Element } from "../element/modules/element/element.entities";
import { HebrewLetter } from "../kabbalah/modules/hebrew-letter/hebrew-letter.entities";
import { Sefirah } from "../kabbalah/modules/sefirah/sefirah.entities";

import {
  CARD_DECK_SEEDS,
  CARD_RANK_SEEDS,
  CARD_SUIT_SEEDS,
  PLAYING_CARD_SUIT_SEEDS,
} from "./card.constants";
import { CardDeck } from "./modules/card-deck/card-deck.entities";
import { CardRank } from "./modules/card-rank/card-rank.entities";
import { CardSuit } from "./modules/card-suit/card-suit.entities";
import { LENORMAND_CARD_SEEDS } from "./modules/lenormand-card/lenormand-card.constants";
import { LenormandCard } from "./modules/lenormand-card/lenormand-card.entities";
import { PlayingCardSuit } from "./modules/playing-card-suit/playing-card-suit.entities";
import { TAROT_CARD_SEEDS } from "./modules/tarot-card/tarot-card.constants";
import { TarotCard } from "./modules/tarot-card/tarot-card.entities";

import type { SeedingService } from "../../../../../database/database.types";
import type { CardLinks, CardLookups } from "./card.types";
import type { EntityManager } from "typeorm";

/**
 * Seeds the tarot and Lenormand cards with their links. It runs after the
 * element, astrology and kabbalah seeds, reads their rows (astrology sign
 * decans included) by name, and never imports their modules. Rows link
 * backwards: lookups, then the card tables.
 */
@Injectable()
export class CardService implements SeedingService {
  // 🏗 Dependency Injection

  constructor(private readonly subjectService: SubjectService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Seeds the four lookups, each linking only to earlier rows. */
  private async seedCardLookups(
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
        columns: {
          element: this.subjectService.linkedRow(links.elements, element),
          latinName,
        },
      })),
    );
    const playingCardSuits = await this.subjectService.seedLookups(
      entityManager,
      PlayingCardSuit,
      PLAYING_CARD_SUIT_SEEDS.map(({ latinName, tarotSuit, ...seed }) => ({
        ...seed,
        columns: {
          latinName,
          tarotSuit: this.subjectService.requireRow(suits, tarotSuit),
        },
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
          sefirah: this.subjectService.requireRow(links.sefirot, sefirah),
        },
      })),
    );
    return { decks, playingCardSuits, ranks, suits };
  }

  /** Seeds the Lenormand subjects with their playing card, ruler, Sefirah and element, modality, polarity and chakra. */
  private async seedLenormandCards(
    entityManager: EntityManager,
    links: CardLinks & CardLookups,
  ): Promise<ReadonlyMap<string, LenormandCard>> {
    const deck = this.subjectService.requireRow(links.decks, "Lenormand");

    return this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => ({
          asteroid: this.subjectService.linkedRow(
            links.asteroids,
            seed.asteroid,
          ),
          cardRank: this.subjectService.requireRow(links.ranks, seed.cardRank),
          chakra: this.subjectService.requireRow(links.chakras, seed.chakra),
          deck,
          element: this.subjectService.requireRow(links.elements, seed.element),
          latinName: seed.latinName,
          modality: this.subjectService.requireRow(
            links.modalities,
            seed.modality,
          ),
          planet: this.subjectService.linkedRow(links.planets, seed.planet),
          playingCardSuit: this.subjectService.requireRow(
            links.playingCardSuits,
            seed.playingCardSuit,
          ),
          polarity: this.subjectService.requireRow(
            links.polarities,
            seed.polarity,
          ),
          sefirah: this.subjectService.requireRow(links.sefirot, seed.sefirah),
          sign: this.subjectService.linkedRow(links.signs, seed.sign),
        }),
        entity: LenormandCard,
      },
      LENORMAND_CARD_SEEDS,
    );
  }

  /** Seeds the tarot subjects with their suit, rank, letter, decan or own sign and planet, and element, modality, polarity and chakra. */
  private async seedTarotCards(
    entityManager: EntityManager,
    links: CardLinks & CardLookups,
  ): Promise<ReadonlyMap<string, TarotCard>> {
    const deck = this.subjectService.requireRow(links.decks, "Tarot");

    return this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => ({
          cardRank: this.subjectService.linkedRow(links.ranks, seed.cardRank),
          chakra: this.subjectService.requireRow(links.chakras, seed.chakra),

          astrologySignDecan: this.subjectService.linkedRow(
            links.astrologySignDecans,
            seed.astrologySignDecan,
          ),
          deck,
          element: this.subjectService.requireRow(links.elements, seed.element),
          hebrewLetter: this.subjectService.linkedRow(
            links.hebrewLetters,
            seed.hebrewLetter,
          ),
          latinName: seed.latinName,
          modality: this.subjectService.requireRow(
            links.modalities,
            seed.modality,
          ),
          planet: this.subjectService.linkedRow(links.planets, seed.planet),
          polarity: this.subjectService.requireRow(
            links.polarities,
            seed.polarity,
          ),
          sign: this.subjectService.linkedRow(links.signs, seed.sign),
          suit: this.subjectService.requireRow(links.suits, seed.suit),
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
      astrologySignDecans: await this.subjectService.loadSubjects(
        entityManager,
        AstrologySignDecan,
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
    const lookups = await this.seedCardLookups(entityManager, links);

    await this.seedTarotCards(entityManager, { ...links, ...lookups });
    await this.seedLenormandCards(entityManager, { ...links, ...lookups });
  }
}
