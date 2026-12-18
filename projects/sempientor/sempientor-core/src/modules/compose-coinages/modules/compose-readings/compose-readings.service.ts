import { Injectable } from "@nestjs/common";

import { composeReadings, readingParts } from "./compose-readings.utilities";

import type {
  Reading,
  ReadingBase,
  ReadingSense,
} from "../../compose-coinages.types";

/**
 * Composes affix-sense readings over root bases and orders a reading's parts.
 */
@Injectable()
export class ComposeReadingsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Applies a sense to fitting bases first, then the rest, up to `limit`. */
  composeReadings(
    sense: ReadingSense,
    bases: readonly ReadingBase[],
    limit: number,
  ): { readings: Reading[]; truncated: boolean } {
    return composeReadings(sense, bases, limit);
  }

  /** Orders the root and affix sense of a reading in word order. */
  readingParts(reading: {
    base: ReadingBase;
    sense: ReadingSense;
  }): { morphemeId: string; senseId: null | string }[] {
    return readingParts(reading);
  }
}
