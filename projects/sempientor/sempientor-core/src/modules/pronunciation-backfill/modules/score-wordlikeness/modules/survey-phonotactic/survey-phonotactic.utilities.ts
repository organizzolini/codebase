import {
  KEY_SEPARATOR,
  SYLLABLE_END,
  SYLLABLE_START,
} from "../../../learn-phonotactics/learn-phonotactics.constants";
import {
  compareText,
  parseTranscription,
} from "../../../learn-phonotactics/learn-phonotactics.utilities";
import { scoreSyllables } from "../../score-wordlikeness.utilities";

import type { Syllable } from "../../../learn-phonotactics/learn-phonotactics.types";
import type { WordlikenessModel } from "../../score-wordlikeness.types";
import type {
  Inventory,
  OccupantRow,
  PhonotacticRun,
  RankedGap,
  SequenceRanking,
  SlotBounds,
} from "./survey-phonotactic.types";
import type { SyllableSlot } from "@codebase/sempientor-db";

// 🌎 Public Functions

/** Indexes the rows the corpus shows often enough: the segments at each position and the pairs. */
export function buildInventory(
  segments: readonly {
    segment: string;
    slot: SyllableSlot;
    slotIndex: number;
  }[],
  pairs: readonly { following: string; preceding: string }[],
): Inventory {
  const positions = new Map<string, string[]>();

  for (const { segment, slot, slotIndex } of segments) {
    const key = [slot, slotIndex].join(KEY_SEPARATOR);

    positions.set(key, [...(positions.get(key) ?? []), segment]);
  }

  for (const found of positions.values()) {
    found.sort(compareText);
  }

  return {
    pairs: new Set(
      pairs.map(({ following, preceding }) =>
        [preceding, following].join(KEY_SEPARATOR),
      ),
    ),
    positions,
  };
}

/** Highest score first, then by form, so ties never depend on arrival order. */
export function compareGaps(a: RankedGap, b: RankedGap): number {
  return b.score - a.score || compareText(a.form, b.form);
}

/** Every monosyllable the inventory allows: each position holds a shown segment, and each adjacent pair, edges included, is shown. */
export function* enumerateSyllables(
  inventory: Inventory,
  bounds: SlotBounds,
): Generator<Syllable> {
  const nuclei = new Map<string, PhonotacticRun[]>();
  const codas = new Map<string, PhonotacticRun[]>();

  for (const onset of runs({
    inventory,
    maximum: bounds.maximumOnset,
    previous: SYLLABLE_START,
    slot: "onset",
  })) {
    const nucleiAfter = memoize(nuclei, onset.last, () =>
      runs({
        inventory,
        maximum: bounds.maximumNucleus,
        previous: onset.last,
        slot: "nucleus",
      }).filter(({ segments }) => segments.length > 0),
    );

    for (const nucleus of nucleiAfter) {
      const codasAfter = memoize(codas, nucleus.last, () =>
        runs({
          inventory,
          maximum: bounds.maximumCoda,
          previous: nucleus.last,
          slot: "coda",
        }),
      );

      for (const coda of codasAfter) {
        if (
          inventory.pairs.has([coda.last, SYLLABLE_END].join(KEY_SEPARATOR))
        ) {
          yield {
            coda: coda.segments,
            nucleus: nucleus.segments,
            onset: onset.segments,
          };
        }
      }
    }
  }
}

/** The sequence as a slashed transcription without stress, the form a candidate carries. */
export function formOf(syllable: Syllable): string {
  return `/${[...syllable.onset, ...syllable.nucleus, ...syllable.coda].join("")}/`;
}

/** Adds the words of each monosyllabic transcription to the entry under its form, and counts the transcriptions the parser rejects. */
export function groupOccupants(
  rows: readonly OccupantRow[],
  occupants: Map<string, string[]>,
): number {
  let rejected = 0;

  for (const { ipa, wordIds } of rows) {
    const syllables = parseTranscription(ipa);
    const [only, ...rest] = syllables ?? [];

    if (syllables === undefined) {
      rejected += 1;
    } else if (only !== undefined && rest.length === 0) {
      const form = formOf(only);

      occupants.set(form, [...(occupants.get(form) ?? []), ...wordIds]);
    }
  }

  return rejected;
}

/** The one row a statement must return, or an error naming what was missing. */
export function onlyRow<Row>(rows: readonly Row[], missing: string): Row {
  const [row] = rows;

  if (row === undefined) {
    throw new Error(missing);
  }

  return row;
}

/** Scores every enumerated sequence, and keeps the `limit` unattested ones that sound most English. */
export function rankSequences(request: {
  bounds: SlotBounds;
  inventory: Inventory;
  limit: number;
  model: WordlikenessModel;
  occupied: ReadonlyMap<string, unknown>;
}): SequenceRanking {
  const { bounds, inventory, limit, model, occupied } = request;
  const attested: RankedGap[] = [];
  let enumerated = 0;
  let gaps: RankedGap[] = [];
  let unattested = 0;

  for (const syllable of enumerateSyllables(inventory, bounds)) {
    const form = formOf(syllable);
    const { score, unseen } = scoreSyllables(model, [syllable]);

    enumerated += 1;

    if (occupied.has(form)) {
      attested.push({ form, score, unseen });
    } else {
      unattested += 1;
      gaps.push({ form, score, unseen });

      // Trimming at twice the cap keeps memory bounded while the order stays exact.
      if (gaps.length >= limit * 2) {
        gaps = gaps.toSorted(compareGaps).slice(0, limit);
      }
    }
  }

  return {
    attested,
    enumerated,
    gaps: gaps.toSorted(compareGaps).slice(0, limit),
    unattested,
  };
}

/** The word that carries a sound, the first by id so reruns agree, or null when none does. */
export function wordOf(wordIds: readonly string[] | undefined): null | string {
  return wordIds?.toSorted()[0] ?? null;
}

// 🔏 Private Functions

/** The entry under `key`, computed once. */
function memoize<Value>(
  cache: Map<string, Value>,
  key: string,
  compute: () => Value,
): Value {
  const cached = cache.get(key);

  if (cached !== undefined) {
    return cached;
  }

  const value = compute();

  cache.set(key, value);

  return value;
}

/** Every run of shown segments, up to `maximum` long, that may follow `previous`, the empty run first. */
function runs(request: {
  inventory: Inventory;
  maximum: number;
  previous: string;
  slot: SyllableSlot;
}): PhonotacticRun[] {
  const { inventory, maximum, previous, slot } = request;
  const found: PhonotacticRun[] = [];

  /** Records the run, then extends it by each shown segment that may follow its last. */
  function grow(run: PhonotacticRun): void {
    found.push(run);

    if (run.segments.length === maximum) {
      return;
    }

    const key = [slot, run.segments.length].join(KEY_SEPARATOR);

    for (const segment of inventory.positions.get(key) ?? []) {
      if (inventory.pairs.has([run.last, segment].join(KEY_SEPARATOR))) {
        grow({ last: segment, segments: [...run.segments, segment] });
      }
    }
  }

  grow({ last: previous, segments: [] });

  return found;
}
