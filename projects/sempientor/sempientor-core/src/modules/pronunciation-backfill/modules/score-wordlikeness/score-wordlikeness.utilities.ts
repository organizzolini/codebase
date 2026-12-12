import { KEY_SEPARATOR } from "../learn-phonotactics/learn-phonotactics.constants";
import {
  parseTranscription,
  syllableEvents,
} from "../learn-phonotactics/learn-phonotactics.utilities";

import {
  modelOptionsSchema,
  transcriptionSchema,
} from "./score-wordlikeness.constants";

import type { Syllable } from "../learn-phonotactics/learn-phonotactics.types";
import type {
  BiphoneProbability,
  ModelOptions,
  SegmentProbability,
  WordlikenessModel,
  WordlikenessScore,
} from "./score-wordlikeness.types";

// 🌎 Public Functions

/** Indexes the learned rows, and sets the floor to the lesser of the option and half the rarest seen probability. */
export function buildWordlikenessModel(
  segments: readonly SegmentProbability[],
  biphones: readonly BiphoneProbability[],
  options: ModelOptions = {},
): WordlikenessModel {
  const { floor } = modelOptionsSchema.parse(options);
  const rarest = Math.min(
    ...segments.map(({ probability }) => probability),
    ...biphones.map(({ probability }) => probability),
  );

  return {
    biphones: new Map(
      biphones.map(({ following, preceding, probability }) => [
        [preceding, following].join(KEY_SEPARATOR),
        probability,
      ]),
    ),
    floor: Math.min(floor, rarest / 2),
    segments: new Map(
      segments.map(({ probability, segment, slot, slotIndex }) => [
        [slot, slotIndex, segment].join(KEY_SEPARATOR),
        probability,
      ]),
    ),
  };
}

/** Scores syllables: the mean log probability of their positioned segments averaged with that of their pairs. */
export function scoreSyllables(
  model: WordlikenessModel,
  syllables: readonly Syllable[],
): WordlikenessScore {
  if (syllables.length === 0) {
    throw new RangeError("Nothing to score: no syllables.");
  }

  const events = syllables.map((syllable) => syllableEvents(syllable));
  const segments = events.flatMap(({ segments: found }) =>
    found.map(({ segment, slot, slotIndex }) =>
      model.segments.get(
        [slot, slotIndex, segment.normalize("NFD")].join(KEY_SEPARATOR),
      ),
    ),
  );
  const pairs = events.flatMap(({ pairs: found }) =>
    found.map(([preceding, following]) =>
      model.biphones.get(
        [preceding.normalize("NFD"), following.normalize("NFD")].join(
          KEY_SEPARATOR,
        ),
      ),
    ),
  );
  const logProbability =
    (meanLog(segments, model.floor) + meanLog(pairs, model.floor)) / 2;

  return {
    logProbability,
    score: Math.exp(logProbability),
    unseen: [...segments, ...pairs].filter((value) => value === undefined)
      .length,
  };
}

/** Scores a phonemic transcription such as `/ˈkæt/`, splitting it into syllables as the learner does. */
export function scoreTranscription(
  model: WordlikenessModel,
  transcription: string,
): WordlikenessScore {
  const syllables = parseTranscription(
    transcriptionSchema.parse(transcription),
  );

  if (syllables === undefined) {
    throw new RangeError(
      `Not a clean phonemic transcription: ${transcription}`,
    );
  }

  return scoreSyllables(model, syllables);
}

// 🔏 Private Functions

/** The mean natural log of the probabilities, an unseen one standing in as `floor`. */
function meanLog(
  probabilities: readonly (number | undefined)[],
  floor: number,
): number {
  const total = probabilities.reduce<number>(
    (sum, probability) => sum + Math.log(probability ?? floor),
    0,
  );

  return total / probabilities.length;
}
