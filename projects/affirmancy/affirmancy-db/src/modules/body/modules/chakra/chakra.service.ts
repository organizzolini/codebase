import { Injectable } from "@nestjs/common";

import { Element } from "../../../element/modules/elemental/modules/element/element.entities";
import { Color } from "../../../element/modules/material/modules/color/color.entities";
import { Solfeggio } from "../../../music/modules/solfeggio/solfeggio.entities";
import { SubjectService } from "../../../subject/subject.service";
import { requireRow } from "../../../subject/subject.utilities";

import { CHAKRA_SEEDS } from "./chakra.constants";
import { Chakra } from "./chakra.entities";

import type { SeedingService } from "../../../database/database.types";
import type { EntityManager } from "typeorm";

/**
 * Seeds the chakra subjects with their syllable, petals, color, element and
 * tone. It runs after the element and Solfeggio seeds, reads their rows by
 * name, and never imports their modules; the Sefirot link to the chakras.
 */
@Injectable()
export class ChakraService implements SeedingService {
  // 🏗 Dependency Injection

  constructor(private readonly subjectService: SubjectService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Loads the chakra subjects in the caller's transaction, after elements
   * and the Solfeggio tones. Idempotent; never deletes.
   */
  public async seed(entityManager: EntityManager): Promise<void> {
    const colors = await this.subjectService.loadSubjects(entityManager, Color);
    const elements = await this.subjectService.loadSubjects(
      entityManager,
      Element,
    );
    const solfeggios = await this.subjectService.loadSubjects(
      entityManager,
      Solfeggio,
    );

    await this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => ({
          color: requireRow(colors, seed.color),
          element: requireRow(elements, seed.element),
          petals: seed.petals,
          solfeggio: requireRow(solfeggios, seed.solfeggio),
          syllable: seed.syllable,
        }),
        entity: Chakra,
      },
      CHAKRA_SEEDS,
    );
  }
}
