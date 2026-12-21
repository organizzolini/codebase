import type { SequenceEntity } from "./number.entities";
import type { GraphQLData } from "@codebase/interface";

// 🌎 Public Functions

/** The other members of the cycle an aliquot sequence closes on the number it started from; none when it does not return there. */
export function partnersOf({
  ending,
  terms,
}: GraphQLData<SequenceEntity>): number[] {
  const [start] = terms;

  return ending === "repeat" && terms.at(-1) === start
    ? terms.slice(1, -1).filter((term) => term !== start)
    : [];
}

/** A walked path as a sequence: it ends in a repeat, past the stored numbers, or at a missing next term. */
export function sequenceOf(
  kind: string,
  path: readonly number[],
  maximum: number,
): GraphQLData<SequenceEntity> {
  const last = path.at(-1) ?? 0;
  const ending =
    path.indexOf(last) === path.length - 1
      ? last > maximum
        ? "beyond-range"
        : "missing"
      : "repeat";

  return { ending, kind, terms: [...path] };
}

// 🔏 Private Functions
