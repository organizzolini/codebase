import { Injectable } from "@nestjs/common";

import { AstrologyPlanet } from "../astrology/modules/astrology-planet/astrology-planet.entity";
import { SubjectService } from "../subject/subject.service";
import { linkedRow, requireRow } from "../subject/subject.utilities";

import { HAND_FINGER_SEEDS } from "./hand.constants";
import { HandFinger } from "./modules/hand-finger/hand-finger.entity";
import { HAND_PHALANX_SEEDS } from "./modules/hand-phalanx/hand-phalanx.constants";
import { HandPhalanx } from "./modules/hand-phalanx/hand-phalanx.entity";
import { HAND_REGION_SEEDS } from "./modules/hand-region/hand-region.constants";
import { HandRegion } from "./modules/hand-region/hand-region.entity";
import { PALM_LINE_SEEDS } from "./modules/palm-line/palm-line.constants";
import { PalmLine } from "./modules/palm-line/palm-line.entity";

import type { SeedingService } from "../database/database.types";
import type { EntityManager } from "typeorm";

/**
 * Seeds the hand region, hand phalanx and palm line subjects and the finger
 * lookup. It runs after `AstrologyService.seed`, whose planets it reads by name
 * with `SubjectService.loadDetails`, and never imports its module.
 */
@Injectable()
export class HandService implements SeedingService {
  // 🏗 Dependency Injection

  constructor(private readonly subjectService: SubjectService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Seeds the phalanx subjects: a finger and a position each. */
  private async seedPhalanges(
    entityManager: EntityManager,
    fingers: ReadonlyMap<string, HandFinger>,
  ): Promise<void> {
    const subjects = await this.subjectService.seedSubjects(
      entityManager,
      "hand-phalanx",
      HAND_PHALANX_SEEDS,
    );

    for (const seed of HAND_PHALANX_SEEDS) {
      await this.subjectService.seedDetail(entityManager, {
        entity: HandPhalanx,
        subject: requireRow(subjects, seed.name),
        values: {
          finger: requireRow(fingers, seed.finger),
          position: seed.position,
        },
      });
    }
  }

  /** Seeds the region subjects with their finger and planet. */
  private async seedRegions(
    entityManager: EntityManager,
    fingers: ReadonlyMap<string, HandFinger>,
  ): Promise<void> {
    const planets = await this.subjectService.loadDetails(
      entityManager,
      AstrologyPlanet,
    );
    const subjects = await this.subjectService.seedSubjects(
      entityManager,
      "hand-region",
      HAND_REGION_SEEDS,
    );

    for (const seed of HAND_REGION_SEEDS) {
      await this.subjectService.seedDetail(entityManager, {
        entity: HandRegion,
        subject: requireRow(subjects, seed.name),
        values: {
          finger: linkedRow(fingers, seed.finger),
          planet: linkedRow(planets, seed.planet),
        },
      });
    }
  }

  // 🌎 Public Methods

  /**
   * Loads hand subjects, typed rows and the finger lookup in the caller's
   * transaction, after subjects and astrology. Idempotent; never deletes.
   */
  public async seed(entityManager: EntityManager): Promise<void> {
    const fingers = await this.subjectService.seedLookups(
      entityManager,
      HandFinger,
      HAND_FINGER_SEEDS,
    );

    await this.seedRegions(entityManager, fingers);
    await this.seedPhalanges(entityManager, fingers);
    await this.subjectService.seedPlainCategory(entityManager, {
      entity: PalmLine,
      seeds: PALM_LINE_SEEDS,
      slug: "palm-line",
    });
  }
}
