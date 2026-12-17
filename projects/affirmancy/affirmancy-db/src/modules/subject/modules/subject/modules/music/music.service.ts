import { Injectable } from "@nestjs/common";

import { SubjectService } from "../../../../subject.service";
import { differsFrom, linkedRow, requireRow } from "../../subject.utilities";
import { HandPhalanx } from "../body/modules/hand/modules/hand-phalanx/hand-phalanx.entities";

import { GuidonianHandPositionSyllable } from "./modules/guidonian-hand-position-syllable/guidonian-hand-position-syllable.entities";
import { GUIDONIAN_HAND_POSITION_SEEDS } from "./modules/guidonian-hand-position/guidonian-hand-position.constants";
import { GuidonianHandPosition } from "./modules/guidonian-hand-position/guidonian-hand-position.entities";
import { HEXACHORD_SEEDS } from "./modules/hexachord/hexachord.constants";
import { Hexachord } from "./modules/hexachord/hexachord.entities";
import { deriveHexachordSyllables } from "./modules/hexachord/hexachord.utilities";
import { Pitch } from "./modules/pitch/pitch.entities";
import { PitchService } from "./modules/pitch/pitch.service";
import { Solfeggio } from "./modules/solfeggio/solfeggio.entities";

import type { SeedingService } from "../../../../../database/database.types";
import type { EntityManager } from "typeorm";

/**
 * Seeds the pitch, hexachord and Guidonian hand position subjects and the
 * syllable each position takes in each hexachord. It runs after the Solfeggio
 * seed and the hand seed (phalanges), reads their rows by name and never
 * imports their modules.
 */
@Injectable()
export class MusicService implements SeedingService {
  // 🏗 Dependency Injection

  constructor(
    private readonly pitchService: PitchService,
    private readonly subjectService: SubjectService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Seeds the positions, then the syllables each takes in each hexachord. */
  private async seedGuidonianHand(
    entityManager: EntityManager,
    links: {
      readonly hexachords: ReadonlyMap<string, Hexachord>;
      readonly pitches: ReadonlyMap<string, Pitch>;
    },
  ): Promise<ReadonlyMap<string, GuidonianHandPosition>> {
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
          alternatePitch: linkedRow(links.pitches, seed.alternatePitch),
          handPhalanx: requireRow(phalanges, seed.handPhalanx),
          noteName: seed.noteName,
          pitch: requireRow(links.pitches, seed.pitch),
          position: seed.position,
        }),
        entity: GuidonianHandPosition,
      },
      GUIDONIAN_HAND_POSITION_SEEDS,
    );

    await this.seedSyllables(entityManager, {
      hexachords: links.hexachords,
      pitches: links.pitches,
      positions,
      solfeggios,
    });

    return positions;
  }

  /** Seeds the syllable each position takes in each hexachord, derived from the hexachord definitions. */
  private async seedSyllables(
    entityManager: EntityManager,
    links: {
      readonly hexachords: ReadonlyMap<string, Hexachord>;
      readonly pitches: ReadonlyMap<string, Pitch>;
      readonly positions: ReadonlyMap<string, GuidonianHandPosition>;
      readonly solfeggios: ReadonlyMap<string, Solfeggio>;
    },
  ): Promise<void> {
    const repository = entityManager.getRepository(
      GuidonianHandPositionSyllable,
    );

    for (const seed of GUIDONIAN_HAND_POSITION_SEEDS) {
      const guidonianHandPosition = requireRow(links.positions, seed.name);
      const midiNoteNumbers = [seed.pitch, seed.alternatePitch].flatMap(
        (pitchName) =>
          pitchName === null
            ? []
            : [requireRow(links.pitches, pitchName).midiNoteNumber],
      );

      for (const midiNoteNumber of midiNoteNumbers) {
        for (const { hexachordName, solfeggioName } of deriveHexachordSyllables(
          midiNoteNumber,
          HEXACHORD_SEEDS,
        )) {
          const hexachord = requireRow(links.hexachords, hexachordName);
          const values = {
            solfeggio: requireRow(links.solfeggios, solfeggioName),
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
   * Loads the music subjects in the caller's transaction, after the Solfeggio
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
      this.pitchService.buildSeeds(),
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

    await this.seedGuidonianHand(entityManager, { hexachords, pitches });
  }
}
