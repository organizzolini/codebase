import { Injectable } from "@nestjs/common";

import { AstrologyPlanet } from "../../../astrology/modules/celestial-body/modules/astrology-planet/astrology-planet.entities";
import { AstrologySign } from "../../../astrology/modules/zodiac/modules/astrology-sign/astrology-sign.entities";
import { SubjectService } from "../../../subject/subject.service";
import { linkedRow, requireRow } from "../../../subject/subject.utilities";

import { HAND_FINGER_SEEDS } from "./hand.constants";
import { HandFinger } from "./modules/hand-finger/hand-finger.entities";
import { HAND_PHALANX_SEEDS } from "./modules/hand-phalanx/hand-phalanx.constants";
import { HandPhalanx } from "./modules/hand-phalanx/hand-phalanx.entities";
import { HAND_REGION_SEEDS } from "./modules/hand-region/hand-region.constants";
import { HandRegion } from "./modules/hand-region/hand-region.entities";
import { PALM_LINE_SEEDS } from "./modules/palm-line/palm-line.constants";
import { PalmLine } from "./modules/palm-line/palm-line.entities";

import type { SeedingService } from "../../../database/database.types";
import type { EntityManager } from "typeorm";

/**
 * Seeds the hand region, hand phalanx and palm line subjects and the finger
 * lookup. It runs after `AstrologyService.seed`, whose planets and signs it
 * reads by name with `SubjectService.loadSubjects`, and never imports its
 * module.
 */
@Injectable()
export class HandService implements SeedingService {
  // 🏗 Dependency Injection

  constructor(private readonly subjectService: SubjectService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Seeds the phalanx subjects: a finger, a position, a planet and a sign. */
  private async seedPhalanges(
    entityManager: EntityManager,
    links: { readonly fingers: ReadonlyMap<string, HandFinger> },
  ): Promise<ReadonlyMap<string, HandPhalanx>> {
    const planets = await this.subjectService.loadSubjects(
      entityManager,
      AstrologyPlanet,
    );
    const signs = await this.subjectService.loadSubjects(
      entityManager,
      AstrologySign,
    );

    return this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => ({
          finger: requireRow(links.fingers, seed.finger),
          planet: requireRow(planets, seed.planet),
          position: seed.position,
          sign: linkedRow(signs, seed.sign),
        }),
        entity: HandPhalanx,
      },
      HAND_PHALANX_SEEDS,
    );
  }

  /** Seeds the region subjects with their finger and planet. */
  private async seedRegions(
    entityManager: EntityManager,
    links: { readonly fingers: ReadonlyMap<string, HandFinger> },
  ): Promise<ReadonlyMap<string, HandRegion>> {
    const planets = await this.subjectService.loadSubjects(
      entityManager,
      AstrologyPlanet,
    );

    return this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => ({
          finger: linkedRow(links.fingers, seed.finger),
          planet: linkedRow(planets, seed.planet),
        }),
        entity: HandRegion,
      },
      HAND_REGION_SEEDS,
    );
  }

  // 🌎 Public Methods

  /**
   * Loads the hand subjects and the finger lookup in the caller's
   * transaction, after astrology. Idempotent; never deletes.
   */
  public async seed(entityManager: EntityManager): Promise<void> {
    const fingers = await this.subjectService.seedLookups(
      entityManager,
      HandFinger,
      HAND_FINGER_SEEDS,
    );

    await this.seedRegions(entityManager, { fingers });
    await this.seedPhalanges(entityManager, { fingers });
    await this.subjectService.seedSubjects(
      entityManager,
      { entity: PalmLine },
      PALM_LINE_SEEDS,
    );
  }
}
