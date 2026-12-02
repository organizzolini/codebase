import { Injectable } from "@nestjs/common";

import { SubjectService } from "../subject/subject.service";
import { requireRow } from "../subject/subject.utilities";

import { ANGELIC_CHOIR_SEEDS } from "./angelic-choir.constants";
import { AngelicChoir } from "./angelic-choir.entity";
import { ChoirSphere } from "./choir-sphere.entity";
import { CHOIR_SPHERE_SEEDS } from "./christianity.constants";
import { SIN_SEEDS } from "./sin.constants";
import { Sin } from "./sin.entity";
import { VIRTUE_SEEDS } from "./virtue.constants";
import { Virtue } from "./virtue.entity";

import type { EntityManager } from "typeorm";

/**
 * Seeds the angelic choir, sin and virtue subjects and the choir sphere
 * lookup. It links only within its own tables (a sin to its virtue, a choir to
 * its sphere), so it has no ordering constraint beyond `SubjectService.seed`.
 */
@Injectable()
export class ChristianityService {
  // 🏗 Dependency Injection

  constructor(private readonly subjectService: SubjectService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Seeds the choir subjects with their Latin name and sphere. */
  private async seedChoirs(entityManager: EntityManager): Promise<void> {
    const spheres = await this.subjectService.seedLookups(
      entityManager,
      ChoirSphere,
      CHOIR_SPHERE_SEEDS,
    );
    const subjects = await this.subjectService.seedSubjects(
      entityManager,
      "angelic-choir",
      ANGELIC_CHOIR_SEEDS,
    );

    for (const seed of ANGELIC_CHOIR_SEEDS) {
      await this.subjectService.seedDetail(entityManager, {
        entity: AngelicChoir,
        subject: requireRow(subjects, seed.name),
        values: {
          latinName: seed.latinName,
          sphere: requireRow(spheres, seed.sphere),
        },
      });
    }
  }

  /** Seeds the virtues, then the sins that each link to one. */
  private async seedSinsAndVirtues(
    entityManager: EntityManager,
  ): Promise<void> {
    const virtueSubjects = await this.subjectService.seedSubjects(
      entityManager,
      "virtue",
      VIRTUE_SEEDS,
    );
    const virtues = new Map<string, Virtue>();

    for (const seed of VIRTUE_SEEDS) {
      virtues.set(
        seed.name,
        await this.subjectService.seedDetail(entityManager, {
          entity: Virtue,
          subject: requireRow(virtueSubjects, seed.name),
          values: { latinName: seed.latinName },
        }),
      );
    }

    const sinSubjects = await this.subjectService.seedSubjects(
      entityManager,
      "sin",
      SIN_SEEDS,
    );

    for (const seed of SIN_SEEDS) {
      await this.subjectService.seedDetail(entityManager, {
        entity: Sin,
        subject: requireRow(sinSubjects, seed.name),
        values: {
          latinName: seed.latinName,
          virtue: requireRow(virtues, seed.virtue),
        },
      });
    }
  }

  // 🌎 Public Methods

  /**
   * Loads the sin, virtue and angelic choir subjects with their typed rows and
   * the sphere lookup through `entityManager`, which the caller runs in a
   * transaction, after `SubjectService.seed`. Idempotent: it adds and updates,
   * and never deletes.
   */
  public async seed(entityManager: EntityManager): Promise<void> {
    await this.seedSinsAndVirtues(entityManager);
    await this.seedChoirs(entityManager);
  }
}
