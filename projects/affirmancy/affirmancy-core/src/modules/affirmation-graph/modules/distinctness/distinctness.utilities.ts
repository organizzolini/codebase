import {
  DISTINCTNESS_IGNORED_WORDS,
  NEAR_DUPLICATE_OVERLAP,
} from "./distinctness.constants";

import type { Facet } from "../../../prompt/prompt.types";
import type {
  IdentifiedGrammar,
  StoredAffirmation,
} from "../../affirmation-graph.types";
import type { ClashGroup, LineProfile } from "./distinctness.types";

// 🌎 Public Functions

/** Counts the lines tagged with each facet, one entry per facet; untagged lines count for none. */
export function countFacetUsage(
  lines: readonly StoredAffirmation[],
  facets: readonly Facet[],
): { count: number; facetName: string }[] {
  return facets.map(({ name }) => ({
    count: lines.filter(({ facetName }) => facetName === name).length,
    facetName: name,
  }));
}

/** A failed judge call as the state keeps it: `Distinctness judge failed: message`. */
export function describeJudgeFailure(error: unknown): string {
  return `Distinctness judge failed: ${error instanceof Error ? error.message : String(error)}`;
}

/** A failed rewrite call as the state keeps it: `Rewrite of 'text' failed: message`. */
export function describeRewriteFailure(text: string, error: unknown): string {
  return `Rewrite of '${text}' failed: ${error instanceof Error ? error.message : String(error)}`;
}

/** The facet a rewrite is tagged with: the one it named when that is a known facet, otherwise the old tag. */
export function facetNameAfterRewrite(
  facets: readonly Facet[],
  writtenFacetName: string | undefined,
  oldFacetName: string | undefined,
): string | undefined {
  return facets.some(({ name }) => name === writtenFacetName)
    ? writtenFacetName
    : oldFacetName;
}

/** Groups lines with equal text or enough shared content words; groups close transitively, and a group's keeper is its earliest line. */
export function findNearDuplicateGroups(
  lines: readonly StoredAffirmation[],
): ClashGroup[] {
  const profiles = lines.map((line) => profileOf(line));
  const pairs: string[][] = [];

  profiles.forEach((first, firstIndex) => {
    profiles.slice(firstIndex + 1).forEach((second) => {
      if (isNearDuplicate(first, second)) {
        pairs.push([first.id, second.id]);
      }
    });
  });

  return connectedIds(pairs).flatMap((component) => {
    const members = profiles.filter(({ id }) => component.includes(id));
    const sameText =
      new Set(members.map(({ normalizedText }) => normalizedText)).size === 1;

    return groupOf(
      members.map(({ id }) => id),
      sameText ? "the same text" : "overlapping content words",
    );
  });
}

/** The id of the line a judge's number names; numbers count from 1, and one outside the list names no line. */
export function idOfLabel(
  lines: readonly StoredAffirmation[],
  label: number,
): string | undefined {
  return label < 1 ? undefined : lines.at(label - 1)?.id;
}

/** Merges judged and deterministic groups: drops unknown ids and single-member groups, fixes keepers, joins groups sharing a line. */
export function mergeClashGroups(
  deterministic: readonly ClashGroup[],
  judged: readonly ClashGroup[],
  lines: readonly StoredAffirmation[],
): ClashGroup[] {
  const knownIds = new Set(lines.map(({ id }) => id));
  const sanitized = [...deterministic, ...judged]
    .flatMap((group) => sanitizeGroup(group, knownIds))
    .toSorted(
      (first, second) =>
        lineIndex(lines, first.keeperId) - lineIndex(lines, second.keeperId),
    );

  return connectedIds(sanitized.map(({ memberIds }) => [...memberIds])).flatMap(
    (component) => {
      const groups = sanitized.filter(({ keeperId }) =>
        component.includes(keeperId),
      );

      return groups.slice(0, 1).map(({ keeperId }) => ({
        keeperId,
        memberIds: lines
          .map(({ id }) => id)
          .filter((id) => component.includes(id)),
        reason: [...new Set(groups.map(({ reason }) => reason))].join("; "),
      }));
    },
  );
}

/** One facet per rewrite of a round: each takes the least-used left, first in facet order, and counts as one more use. */
export function reserveRewriteFacets(
  facetUsage: readonly { count: number; facetName: string }[],
  rewriteCount: number,
): (string | undefined)[] {
  const counts = facetUsage.map((usage) => ({ ...usage }));

  return Array.from({ length: rewriteCount }, () => {
    // A stable sort keeps facet order among equal counts.
    const least = counts.toSorted(
      (first, second) => first.count - second.count,
    )[0];

    if (least !== undefined) {
      least.count += 1;
    }

    return least?.facetName;
  });
}

/** Lists the lines in grammar order, then by rank, so the earliest grammar's line is the first one a group keeps. */
export function sortInGrammarOrder(
  lines: readonly StoredAffirmation[],
  grammars: readonly IdentifiedGrammar[],
): StoredAffirmation[] {
  const grammarPosition = (grammarId: string): number =>
    grammars.findIndex(({ id }) => id === grammarId);

  return lines.toSorted(
    (first, second) =>
      grammarPosition(first.grammarId) - grammarPosition(second.grammarId) ||
      first.rank - second.rank,
  );
}

// 🔏 Private Functions

/** Joins the ids that share a pair or a group into components, each listed once. */
function connectedIds(links: readonly (readonly string[])[]): string[][] {
  const parents = new Map<string, string>();
  const rootOf = (id: string): string => {
    const parent = parents.get(id);

    return parent === undefined || parent === id ? id : rootOf(parent);
  };

  for (const link of links) {
    const [anchor, ...others] = link;

    if (anchor !== undefined) {
      for (const id of others) {
        parents.set(rootOf(id), rootOf(anchor));
      }
    }
  }

  const components = new Map<string, Set<string>>();

  for (const link of links) {
    for (const id of link) {
      const root = rootOf(id);

      components.set(root, (components.get(root) ?? new Set()).add(id));
    }
  }

  return [...components.values()].map((members) => [...members]);
}

/** Lists the group under its first member as keeper; a group with no member is no group. */
function groupOf(memberIds: readonly string[], reason: string): ClashGroup[] {
  const [keeperId] = memberIds;

  return keeperId === undefined ? [] : [{ keeperId, memberIds, reason }];
}

/** Whether two lines clash: equal once normalized, or their content words overlap enough. */
function isNearDuplicate(first: LineProfile, second: LineProfile): boolean {
  return (
    first.normalizedText === second.normalizedText ||
    sharedShare(first.contentWords, second.contentWords) >=
      NEAR_DUPLICATE_OVERLAP
  );
}

/** The position of a line in the list, or past the end for an unknown id so it sorts last. */
function lineIndex(lines: readonly StoredAffirmation[], id: string): number {
  const index = lines.findIndex((line) => line.id === id);

  return index === -1 ? lines.length : index;
}

/** Lists a line's words without punctuation, and the content words among them. */
function profileOf({ id, text }: StoredAffirmation): LineProfile {
  const words = text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word.length > 0);

  return {
    contentWords: new Set(
      words.filter((word) => !DISTINCTNESS_IGNORED_WORDS.has(word)),
    ),
    id,
    normalizedText: words.join(" "),
  };
}

/** Keeps a group's known members, once each, with a valid keeper; fewer than two members is no group. */
function sanitizeGroup(
  group: ClashGroup,
  knownIds: ReadonlySet<string>,
): ClashGroup[] {
  const memberIds = [...new Set(group.memberIds)].filter((id) =>
    knownIds.has(id),
  );
  const [firstMemberId] = memberIds;

  if (memberIds.length < 2 || firstMemberId === undefined) {
    return [];
  }

  return [
    {
      keeperId: memberIds.includes(group.keeperId)
        ? group.keeperId
        : firstMemberId,
      memberIds,
      reason: group.reason,
    },
  ];
}

/** The share of words two sets have in common, out of all the words either has. */
function sharedShare(
  first: ReadonlySet<string>,
  second: ReadonlySet<string>,
): number {
  const shared = [...first].filter((word) => second.has(word)).length;
  const combined = new Set([...first, ...second]).size;

  return combined === 0 ? 0 : shared / combined;
}
