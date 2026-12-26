import { Injectable } from "@nestjs/common";

import { SubjectService } from "../../../../subject.service";
import { AstrologyPlanet } from "../astrology/modules/astrology-planet/astrology-planet.entities";
import { AstrologySign } from "../astrology/modules/astrology-sign/astrology-sign.entities";
import { Chakra } from "../body/modules/chakra/chakra.entities";
import { Color } from "../element/modules/color/color.entities";
import { Element } from "../element/modules/element/element.entities";

import { HEBREW_LETTER_CLASS_SEEDS } from "./kabbalah.constants";
import { HebrewLetterClass } from "./modules/hebrew-letter-class/hebrew-letter-class.entities";
import { HEBREW_LETTER_SEEDS } from "./modules/hebrew-letter/hebrew-letter.constants";
import { HebrewLetter } from "./modules/hebrew-letter/hebrew-letter.entities";
import { KabbalahWorld } from "./modules/kabbalah-world/kabbalah-world.entities";
import { SEFIRAH_SEEDS } from "./modules/sefirah/sefirah.constants";
import { Sefirah } from "./modules/sefirah/sefirah.entities";

import type { SeedingService } from "../../../../../database/database.types";
import type { EntityManager } from "typeorm";

/**
 * Seeds the Sefirah and Hebrew letter subjects with the Hebrew letter class
 * lookup. It runs after the Kabbalah world, element, astrology and chakra
 * seeds, reads their rows by name, and never imports their modules.
 */
@Injectable()
export class KabbalahService implements SeedingService {
  // 🏗 Dependency Injection

  constructor(private readonly subjectService: SubjectService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Seeds the Hebrew letters: class, governed element, planet or sign, path number and path ends. */
  private async seedHebrewLetters(
    entityManager: EntityManager,
    links: {
      readonly elements: ReadonlyMap<string, Element>;
      readonly planets: ReadonlyMap<string, AstrologyPlanet>;
      readonly sefirot: ReadonlyMap<string, Sefirah>;
      readonly signs: ReadonlyMap<string, AstrologySign>;
    },
  ): Promise<ReadonlyMap<string, HebrewLetter>> {
    const classes = await this.subjectService.seedLookups(
      entityManager,
      HebrewLetterClass,
      HEBREW_LETTER_CLASS_SEEDS,
    );

    return this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => {
          const letterClass = this.subjectService.requireRow(
            classes,
            seed.letterClass,
          );

          return {
            element: this.subjectService.linkedRow(
              links.elements,
              seed.element,
            ),
            firstSefirah: this.subjectService.requireRow(
              links.sefirot,
              seed.firstSefirah,
            ),
            governs: letterClass.governs,
            letterClass,
            pathNumber: seed.pathNumber,
            planet: this.subjectService.linkedRow(links.planets, seed.planet),
            secondSefirah: this.subjectService.requireRow(
              links.sefirot,
              seed.secondSefirah,
            ),
            sign: this.subjectService.linkedRow(links.signs, seed.sign),
          };
        },
        entity: HebrewLetter,
      },
      HEBREW_LETTER_SEEDS,
    );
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
    return this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => ({
          chakra: this.subjectService.requireRow(links.chakras, seed.chakra),
          color: this.subjectService.requireRow(links.colors, seed.color),
          hebrewName: seed.hebrewName,
          latinName: seed.latinName,
          world: this.subjectService.requireRow(links.worlds, seed.world),
        }),
        entity: Sefirah,
      },
      SEFIRAH_SEEDS,
    );
  }

  // 🌎 Public Methods

  /**
   * Loads these subjects and lookups in the caller's transaction, after
   * the worlds, elements, astrology and chakras. Idempotent; never deletes.
   */
  public async seed(entityManager: EntityManager): Promise<void> {
    const chakras = await this.subjectService.loadSubjects(
      entityManager,
      Chakra,
    );
    const colors = await this.subjectService.loadSubjects(entityManager, Color);
    const elements = await this.subjectService.loadSubjects(
      entityManager,
      Element,
    );
    const worlds = await this.subjectService.loadSubjects(
      entityManager,
      KabbalahWorld,
    );
    const sefirot = await this.seedSefirot(entityManager, {
      chakras,
      colors,
      worlds,
    });

    await this.seedHebrewLetters(entityManager, {
      elements,
      planets: await this.subjectService.loadSubjects(
        entityManager,
        AstrologyPlanet,
      ),
      sefirot,
      signs: await this.subjectService.loadSubjects(
        entityManager,
        AstrologySign,
      ),
    });
  }
}
