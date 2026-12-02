import { Injectable } from "@nestjs/common";

import { AstrologyPlanet } from "../astrology/modules/astrology-planet/astrology-planet.entity";
import { AstrologySign } from "../astrology/modules/astrology-sign/astrology-sign.entity";
import { Color } from "../element/modules/color/color.entity";
import { Element } from "../element/modules/element/element.entity";
import { KabbalahWorld } from "../element/modules/kabbalah-world/kabbalah-world.entity";
import { SubjectService } from "../subject/subject.service";
import { linkedRow, requireRow } from "../subject/subject.utilities";

import {
  HEBREW_LETTER_CLASS_SEEDS,
  RUNE_AETT_SEEDS,
} from "./kabbalah.constants";
import { CHAKRA_SEEDS } from "./modules/chakra/chakra.constants";
import { Chakra } from "./modules/chakra/chakra.entity";
import { HebrewLetterClass } from "./modules/hebrew-letter-class/hebrew-letter-class.entity";
import { HEBREW_LETTER_SEEDS } from "./modules/hebrew-letter/hebrew-letter.constants";
import { HebrewLetter } from "./modules/hebrew-letter/hebrew-letter.entity";
import { RuneAett } from "./modules/rune-aett/rune-aett.entity";
import { RUNE_SEEDS } from "./modules/rune/rune.constants";
import { Rune } from "./modules/rune/rune.entity";
import { SEFIRAH_SEEDS } from "./modules/sefirah/sefirah.constants";
import { Sefirah } from "./modules/sefirah/sefirah.entity";
import { SOLFEGGIO_SEEDS } from "./modules/solfeggio/solfeggio.constants";
import { Solfeggio } from "./modules/solfeggio/solfeggio.entity";

import type { SeedingService } from "../database/database.types";
import type { EntityManager } from "typeorm";

/**
 * Seeds the Solfeggio, chakra, Sefirah, Hebrew letter and rune subjects with
 * their lookups. Tables link backwards in that order. It runs after the element
 * and astrology seeds, reads their rows by name, and never imports their
 * modules.
 */
@Injectable()
export class KabbalahService implements SeedingService {
  // 🏗 Dependency Injection

  constructor(private readonly subjectService: SubjectService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Seeds the chakra subjects with their syllable, petals, color, element and tone. */
  private async seedChakras(
    entityManager: EntityManager,
    links: {
      readonly colors: ReadonlyMap<string, Color>;
      readonly elements: ReadonlyMap<string, Element>;
      readonly solfeggios: ReadonlyMap<string, Solfeggio>;
    },
  ): Promise<ReadonlyMap<string, Chakra>> {
    const subjects = await this.subjectService.seedSubjects(
      entityManager,
      "chakra",
      CHAKRA_SEEDS,
    );
    const chakras = new Map<string, Chakra>();

    for (const seed of CHAKRA_SEEDS) {
      chakras.set(
        seed.name,
        await this.subjectService.seedDetail(entityManager, {
          entity: Chakra,
          subject: requireRow(subjects, seed.name),
          values: {
            color: requireRow(links.colors, seed.color),
            element: requireRow(links.elements, seed.element),
            petals: seed.petals,
            solfeggio: requireRow(links.solfeggios, seed.solfeggio),
            syllable: seed.syllable,
          },
        }),
      );
    }

    return chakras;
  }

  /** Seeds the Hebrew letters: class, governed element, planet or sign, path number and path ends. */
  private async seedHebrewLetters(
    entityManager: EntityManager,
    links: {
      readonly elements: ReadonlyMap<string, Element>;
      readonly planets: ReadonlyMap<string, AstrologyPlanet>;
      readonly sefirot: ReadonlyMap<string, Sefirah>;
      readonly signs: ReadonlyMap<string, AstrologySign>;
    },
  ): Promise<void> {
    const classes = await this.subjectService.seedLookups(
      entityManager,
      HebrewLetterClass,
      HEBREW_LETTER_CLASS_SEEDS,
    );
    const subjects = await this.subjectService.seedSubjects(
      entityManager,
      "hebrew-letter",
      HEBREW_LETTER_SEEDS,
    );

    for (const seed of HEBREW_LETTER_SEEDS) {
      const letterClass = requireRow(classes, seed.letterClass);

      await this.subjectService.seedDetail(entityManager, {
        entity: HebrewLetter,
        subject: requireRow(subjects, seed.name),
        values: {
          element: linkedRow(links.elements, seed.element),
          firstSefirah: requireRow(links.sefirot, seed.firstSefirah),
          governs: letterClass.governs,
          letterClass,
          pathNumber: seed.pathNumber,
          planet: linkedRow(links.planets, seed.planet),
          secondSefirah: requireRow(links.sefirot, seed.secondSefirah),
          sign: linkedRow(links.signs, seed.sign),
        },
      });
    }
  }

  /** Seeds the rune subjects with their letter and aett. */
  private async seedRunes(entityManager: EntityManager): Promise<void> {
    const aetts = await this.subjectService.seedLookups(
      entityManager,
      RuneAett,
      RUNE_AETT_SEEDS,
    );
    const subjects = await this.subjectService.seedSubjects(
      entityManager,
      "rune",
      RUNE_SEEDS,
    );

    for (const seed of RUNE_SEEDS) {
      await this.subjectService.seedDetail(entityManager, {
        entity: Rune,
        subject: requireRow(subjects, seed.name),
        values: { aett: requireRow(aetts, seed.aett), letter: seed.letter },
      });
    }
  }

  /** Seeds the Sefirah subjects with their Hebrew and Latin names, world, color and chakra. */
  private async seedSefirot(
    entityManager: EntityManager,
    links: {
      readonly chakras: ReadonlyMap<string, Chakra>;
      readonly colors: ReadonlyMap<string, Color>;
      readonly worlds: ReadonlyMap<string, KabbalahWorld>;
    },
  ): Promise<ReadonlyMap<string, Sefirah>> {
    const subjects = await this.subjectService.seedSubjects(
      entityManager,
      "sephiroth",
      SEFIRAH_SEEDS,
    );
    const sefirot = new Map<string, Sefirah>();

    for (const seed of SEFIRAH_SEEDS) {
      sefirot.set(
        seed.name,
        await this.subjectService.seedDetail(entityManager, {
          entity: Sefirah,
          subject: requireRow(subjects, seed.name),
          values: {
            chakra: requireRow(links.chakras, seed.chakra),
            color: requireRow(links.colors, seed.color),
            hebrewName: seed.hebrewName,
            latinName: seed.latinName,
            world: requireRow(links.worlds, seed.world),
          },
        }),
      );
    }

    return sefirot;
  }

  /** Seeds the Solfeggio subjects with their tone columns. */
  private async seedSolfeggios(
    entityManager: EntityManager,
  ): Promise<ReadonlyMap<string, Solfeggio>> {
    const subjects = await this.subjectService.seedSubjects(
      entityManager,
      "solfeggio",
      SOLFEGGIO_SEEDS,
    );
    const solfeggios = new Map<string, Solfeggio>();

    for (const seed of SOLFEGGIO_SEEDS) {
      solfeggios.set(
        seed.name,
        await this.subjectService.seedDetail(entityManager, {
          entity: Solfeggio,
          subject: requireRow(subjects, seed.name),
          values: {
            intervalEmoji: seed.intervalEmoji,
            intervalName: seed.intervalName,
            modeName: seed.modeName,
            pitch: seed.pitch,
            ratioDenominator: seed.ratioDenominator,
            ratioNumerator: seed.ratioNumerator,
            tonalFunction: seed.tonalFunction,
          },
        }),
      );
    }

    return solfeggios;
  }

  // 🌎 Public Methods

  /**
   * Loads these subjects, typed rows and lookups in the caller's transaction,
   * after subjects, elements and astrology. Idempotent; never deletes.
   */
  public async seed(entityManager: EntityManager): Promise<void> {
    const colors = await this.subjectService.loadDetails(entityManager, Color);
    const elements = await this.subjectService.loadDetails(
      entityManager,
      Element,
    );
    const worlds = await this.subjectService.loadDetails(
      entityManager,
      KabbalahWorld,
    );
    const solfeggios = await this.seedSolfeggios(entityManager);
    const chakras = await this.seedChakras(entityManager, {
      colors,
      elements,
      solfeggios,
    });
    const sefirot = await this.seedSefirot(entityManager, {
      chakras,
      colors,
      worlds,
    });

    await this.seedHebrewLetters(entityManager, {
      elements,
      planets: await this.subjectService.loadDetails(
        entityManager,
        AstrologyPlanet,
      ),
      sefirot,
      signs: await this.subjectService.loadDetails(
        entityManager,
        AstrologySign,
      ),
    });
    await this.seedRunes(entityManager);
  }
}
