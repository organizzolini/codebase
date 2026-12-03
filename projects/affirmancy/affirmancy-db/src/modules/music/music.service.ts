import { Injectable } from "@nestjs/common";

import { HandPhalanx } from "../body/modules/hand/modules/hand-phalanx/hand-phalanx.entity";
import { Solfeggio } from "../kabbalah/modules/solfeggio/solfeggio.entity";
import { SubjectService } from "../subject/subject.service";
import {
  differsFrom,
  linkedRow,
  requireRow,
} from "../subject/subject.utilities";

import { GuidonianHandPositionSyllable } from "./modules/guidonian-hand-position-syllable/guidonian-hand-position-syllable.entity";
import { GUIDONIAN_HAND_POSITION_SEEDS } from "./modules/guidonian-hand-position/guidonian-hand-position.constants";
import { GuidonianHandPosition } from "./modules/guidonian-hand-position/guidonian-hand-position.entity";
import { HEXACHORD_SEEDS } from "./modules/hexachord/hexachord.constants";
import { Hexachord } from "./modules/hexachord/hexachord.entity";
import { PITCH_SEEDS } from "./modules/pitch/pitch.constants";
import { Pitch } from "./modules/pitch/pitch.entity";
import { deriveHexachordSyllables } from "./music.utilities";

import type { SeedingService } from "../database/database.types";
import type { EntityManager } from "typeorm";

/**
 * Seeds the pitch, hexachord and Guidonian hand position subjects and the
 * syllable each position takes in each hexachord. It runs after the kabbalah
 * seed (Solfeggio) and the hand seed (phalanges), reads their rows by name
 * and never imports their modules.
 */
@Injectable()
export class MusicService implements SeedingService {
  // 🏗 Dependency Injection

  constructor(private readonly subjectService: SubjectService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Seeds the positions, then the syllables each takes in each hexachord. */
  private async seedGuidonianHand(
    entityManager: EntityManager,
    pitches: ReadonlyMap<string, Pitch>,
    hexachords: ReadonlyMap<string, Hexachord>,
  ): Promise<void> {
    const phalanges = await this.subjectService.loadSubjects(
      entityManager,
      HandPhalanx,
    );
    const solfeggios = await this.subjectService.loadSubjects(
      entityManager,
      Solfeggio,
    );
    const positions = await this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => ({
          alternatePitch: linkedRow(pitches, seed.alternatePitch),
          handPhalanx: requireRow(phalanges, seed.handPhalanx),
          noteName: seed.noteName,
          pitch: requireRow(pitches, seed.pitch),
          position: seed.position,
        }),
        entity: GuidonianHandPosition,
      },
      GUIDONIAN_HAND_POSITION_SEEDS,
    );

    await this.seedSyllables(entityManager, {
      hexachords,
      pitches,
      positions,
      solfeggios,
    });
  }

  /** Seeds the syllable each position takes in each hexachord, derived from the hexachord definitions. */
  private async seedSyllables(
    entityManager: EntityManager,
    rows: {
      hexachords: ReadonlyMap<string, Hexachord>;
      pitches: ReadonlyMap<string, Pitch>;
      positions: ReadonlyMap<string, GuidonianHandPosition>;
      solfeggios: ReadonlyMap<string, Solfeggio>;
    },
  ): Promise<void> {
    const repository = entityManager.getRepository(
      GuidonianHandPositionSyllable,
    );

    for (const seed of GUIDONIAN_HAND_POSITION_SEEDS) {
      const guidonianHandPosition = requireRow(rows.positions, seed.name);
      const midiNoteNumbers = [seed.pitch, seed.alternatePitch].flatMap(
        (pitchName) =>
          pitchName === null
            ? []
            : [requireRow(rows.pitches, pitchName).midiNoteNumber],
      );

      for (const midiNoteNumber of midiNoteNumbers) {
        for (const { hexachordName, solfeggioName } of deriveHexachordSyllables(
          midiNoteNumber,
          HEXACHORD_SEEDS,
        )) {
          const hexachord = requireRow(rows.hexachords, hexachordName);
          const values = {
            solfeggio: requireRow(rows.solfeggios, solfeggioName),
          };
          const existingRow = await repository.findOne({
            loadRelationIds: true,
            where: {
              guidonianHandPosition: { id: guidonianHandPosition.id },
              hexachord: { id: hexachord.id },
            },
          });

          if (existingRow !== null && !differsFrom(existingRow, values)) {
            continue;
          }

          const row = existingRow ?? new GuidonianHandPositionSyllable();

          Object.assign(row, { guidonianHandPosition, hexachord, ...values });
          await repository.save(row);
        }
      }
    }
  }

  // 🌎 Public Methods

  /**
   * Loads the music subjects in the caller's transaction, after the kabbalah
   * and hand seeds. Idempotent; never deletes.
   */
  public async seed(entityManager: EntityManager): Promise<void> {
    const pitches = await this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => ({
          flatName: seed.flatName,
          frequencyHertz: seed.frequencyHertz,
          letter: seed.letter,
          midiNoteNumber: seed.midiNoteNumber,
          octave: seed.octave,
          pitchClass: seed.pitchClass,
          sharpName: seed.sharpName,
        }),
        entity: Pitch,
      },
      PITCH_SEEDS,
    );
    const hexachords = await this.subjectService.seedSubjects(
      entityManager,
      {
        columnsOf: (seed) => ({
          startingLetter: seed.startingLetter,
          traditionalName: seed.traditionalName,
        }),
        entity: Hexachord,
      },
      HEXACHORD_SEEDS,
    );

    await this.seedGuidonianHand(entityManager, pitches, hexachords);
  }
}
