import { aliquotSum } from "../divisors/divisors.utilities";

import { ALIQUOT_FATE_EXCEPTIONS } from "./aliquot-fate-exceptions.constants";
import { CYCLE_TAGS, DEFAULT_SEQUENCE_CAPS } from "./sequences.constants";

import type { TagSlug } from "../classify/classify.types";
import type {
  SequenceCaps,
  SequenceFate,
  SequenceKind,
} from "./sequences.types";

// 🌎 Public Functions

/** Follows the sequence from n until it terminates, cycles, or hits a cap. Throws a RangeError for n < 1. */
export function follow(
  n: bigint,
  kind: SequenceKind,
  caps: SequenceCaps,
): SequenceFate {
  const steps = [n];
  const indexByTerm = new Map<bigint, number>([[n, 0]]);
  let current = n;

  // A term past maxValue is listed as the last step and never factorized.
  while (current <= caps.maxValue) {
    const next = nextTerm(current, kind);
    // Only quasi-aliquot 1 steps below 0, to -1; that term is not listed, but 0 is.
    if (next <= 0n) {
      const listed = next === 0n ? [...steps, 0n] : steps;
      return { capped: false, steps: listed, tag: terminatedTag(kind) };
    }

    // A resolving term is checked before the step cap, so it still resolves on the last step.
    const first = indexByTerm.get(next);
    if (first !== undefined) {
      return cycleFate(steps, first, cycleTag(kind, n, steps.slice(first)));
    }
    if (steps.length >= caps.maxSteps) break;

    indexByTerm.set(next, steps.length);
    steps.push(next);
    current = next;
  }

  return { capped: true, steps, tag: unresolvedTag(kind) };
}

/** follow with the default caps, where a known fate in the exceptions list replaces the computed tag. */
export function followWithExceptions(
  n: bigint,
  kind: SequenceKind,
): SequenceFate {
  const fate = follow(n, kind, DEFAULT_SEQUENCE_CAPS);
  const exception =
    kind === "aliquot"
      ? ALIQUOT_FATE_EXCEPTIONS.find((entry) => entry.value === n)
      : undefined;

  return exception === undefined ? fate : { ...fate, tag: exception.known };
}

// 🔏 Private Functions

/** The fate of a sequence whose cycle begins at steps[first], with its tag. */
function cycleFate(steps: bigint[], first: number, tag: TagSlug): SequenceFate {
  return { capped: false, cycle: steps.slice(first), steps, tag };
}

/** The tag for a sequence that entered a cycle, from the cycle's length and whether it holds n. */
function cycleTag(kind: SequenceKind, n: bigint, cycle: bigint[]): TagSlug {
  const shape =
    cycle.length === 1 ? "one" : cycle.length === 2 ? "two" : "longer";

  return CYCLE_TAGS[kind][cycle.includes(n) ? "holdsN" : "missesN"][shape];
}

/** The next term of the kind's rule: sigma(n) - n, or one less for quasi-aliquot. */
function nextTerm(n: bigint, kind: SequenceKind): bigint {
  return kind === "aliquot" ? aliquotSum(n) : aliquotSum(n) - 1n;
}

/** The tag for a sequence that reaches 0. */
function terminatedTag(kind: SequenceKind): TagSlug {
  return kind === "aliquot" ? "terminates" : "quasi-terminates";
}

/** The tag for a sequence that hit a cap. */
function unresolvedTag(kind: SequenceKind): TagSlug {
  return kind === "aliquot" ? "unresolved" : "quasi-unresolved";
}
