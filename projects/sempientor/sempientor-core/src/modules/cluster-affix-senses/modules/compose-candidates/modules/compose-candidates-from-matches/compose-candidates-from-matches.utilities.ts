import { parseTranscription } from "../../../../../pronunciation-backfill/modules/learn-phonotactics/learn-phonotactics.utilities";
import { AFFIX_PARTS_OF_SPEECH } from "../../../../../similar-senses/modules/match-morphemes/match-morphemes.constants";
import {
  compareForms,
  deriveCandidates,
  stackCandidates,
} from "../../compose-candidates.utilities";
import { withoutOwnRoots } from "../assay-candidates/modules/block-meaning/block-meaning.utilities";

import { COMPOSABLE_ROOT } from "./compose-candidates-from-matches.constants";

import type { Syllable } from "../../../../../pronunciation-backfill/modules/learn-phonotactics/learn-phonotactics.types";
import type {
  MatchedAffix,
  MatchedRoot,
} from "../../../../../similar-senses/modules/match-morphemes/match-morphemes.types";
import type { SimilarSense } from "../../../../../similar-senses/similar-senses.types";
import type {
  AffixSenseProfile,
  Derivation,
} from "../../compose-candidates.types";
import type {
  Neighbor,
  PartRow,
} from "../assay-candidates/modules/block-meaning/block-meaning.types";
import type {
  CandidatePart,
  ComposedCandidate,
  ComposedCandidates,
  RawCandidate,
  ScreeningCounts,
  SimilarWordSense,
} from "./compose-candidates-from-matches.types";

// 🌎 Public Functions

/** Orders profiles heaviest first, then by place and morpheme, so a form keeps its first derivation. */
export function compareProfiles(
  a: AffixSenseProfile,
  b: AffixSenseProfile,
): number {
  return (
    b.weight - a.weight ||
    a.position - b.position ||
    compareForms(a.morphemeId, b.morphemeId)
  );
}

/** Applies affix senses to the roots they select, then to forms reached; a form keeps its first derivation. */
export function composeDerivations(request: {
  maximumDepth: number;
  profiles: readonly AffixSenseProfile[];
  roots: readonly MatchedRoot[];
}): Derivation[] {
  const { maximumDepth, profiles, roots } = request;
  const bases = roots.filter(({ form }) => COMPOSABLE_ROOT.test(form));
  const reached = new Map<string, Derivation>();
  let frontier: readonly Derivation[] = [];

  for (let depth = 1; depth <= maximumDepth; depth += 1) {
    const next = new Map<string, Derivation>();

    for (const profile of profiles) {
      const derived =
        depth === 1
          ? deriveCandidates(
              profile,
              bases.filter(({ partOfSpeech }) =>
                profile.selects.includes(partOfSpeech),
              ),
            )
          : stackCandidates(profile, basesFor(profile, frontier));

      for (const derivation of derived) {
        if (!reached.has(derivation.form) && !next.has(derivation.form)) {
          next.set(derivation.form, derivation);
        }
      }
    }

    for (const [form, derivation] of next) {
      reached.set(form, derivation);
    }

    frontier = [...next.values()];
  }

  return [...reached.values()];
}

/** The counts after each stage; a candidate checked for meaning is one with a meaning. */
export function countStages(
  candidates: readonly ComposedCandidate[],
  composedBeforeCap: number,
): ScreeningCounts {
  const unattested = candidates.filter(({ flags }) => !flags.attested);
  const sounding = unattested.filter(({ flags }) => flags.belowFloor !== true);

  return {
    afterForm: unattested.length,
    afterMeaning: sounding.filter(
      ({ flags }) => flags.blockedByMeaning !== true,
    ).length,
    afterPhonotactics: sounding.length,
    composed: candidates.length,
    composedBeforeCap,
    meaningChecked: candidates.filter(({ meaning }) => meaning !== null).length,
  };
}

/** The result of a composition that reached nothing. */
export function emptyResult(
  reason: "no-affixes" | "no-composable" | "no-roots",
  affixesSkipped: number,
): ComposedCandidates {
  return {
    affixesSkipped,
    candidates: [],
    counts: {
      afterForm: 0,
      afterMeaning: 0,
      afterPhonotactics: 0,
      composed: 0,
      composedBeforeCap: 0,
      meaningChecked: 0,
    },
    reason,
  };
}

/** The mean similarity of the parts to the description. */
export function meanFit(parts: readonly CandidatePart[]): number {
  return (
    parts.reduce((sum, { similarity }) => sum + similarity, 0) / parts.length
  );
}

/** The text of a candidate's parts for the embedding, from the glosses and definitions it knows. */
export function partRows(candidate: RawCandidate): PartRow[] {
  return candidate.parts.map((part) => ({
    candidateId: candidate.form,
    definition: part.definition,
    form: part.form,
    glosses: part.kind === "root" ? [part.gloss] : [],
    kind: part.kind,
  }));
}

/** The candidates a composition reached, each with its parts, fit and productivity, best fit first. */
export function rankCandidates(request: {
  affixes: readonly MatchedAffix[];
  definitions: ReadonlyMap<string, null | string>;
  derivations: readonly Derivation[];
  profiles: readonly AffixSenseProfile[];
  roots: readonly MatchedRoot[];
}): RawCandidate[] {
  return request.derivations
    .map(({ form, parts }): RawCandidate => {
      const described = parts.flatMap((part) => describePart(part, request));
      const weights = request.profiles
        .filter(({ senseId }) => parts.some((part) => part.senseId === senseId))
        .map(({ weight }) => weight);

      return {
        fit: meanFit(described),
        form,
        parts: described,
        productivity: Math.min(...weights),
      };
    })
    .toSorted(
      (a, b) =>
        b.fit - a.fit ||
        a.parts.length - b.parts.length ||
        compareForms(a.form, b.form),
    );
}

/** The senses of other words nearest a candidate, best first, with their similarity; its own roots and affix entries are no blocker. */
export function selectNeighbors(request: {
  count: number;
  rootForms: readonly string[];
  senses: readonly Neighbor[];
  similar: readonly SimilarSense[];
}): SimilarWordSense[] {
  const similarity = new Map(
    request.similar.map(({ senseId, similarity: value }) => [senseId, value]),
  );
  const words = request.senses.filter(
    ({ partOfSpeech }) => !AFFIX_PARTS_OF_SPEECH.includes(partOfSpeech),
  );

  return withoutOwnRoots(words, request.rootForms, request.count).map(
    (sense) => ({ ...sense, similarity: similarity.get(sense.senseId) ?? 0 }),
  );
}

/** The parts said in order, each by its first clean transcription, joined at the morpheme boundary; undefined if one has none. */
export function transcribe(
  parts: readonly CandidatePart[],
  pronunciations: ReadonlyMap<string, readonly string[]>,
): undefined | { syllables: Syllable[]; transcription: string } {
  const said: { ipa: string; syllables: Syllable[] }[] = [];

  for (const { matchedSenseId } of parts) {
    const found = (pronunciations.get(matchedSenseId) ?? [])
      .map((ipa) => ({ ipa, syllables: parseTranscription(ipa) }))
      .find(({ syllables }) => syllables !== undefined);

    if (found?.syllables === undefined) {
      return undefined;
    }

    said.push({ ipa: found.ipa, syllables: found.syllables });
  }

  return {
    syllables: said.flatMap(({ syllables }) => syllables),
    transcription: `/${said.map(({ ipa }) => ipa.slice(1, -1)).join(".")}/`,
  };
}

// 🔏 Private Functions

/** The forms a profile may stack on: those it selects the part of speech of, not already carrying its affix. */
function basesFor(
  profile: AffixSenseProfile,
  frontier: readonly Derivation[],
): Derivation[] {
  return frontier
    .filter(
      ({ parts, produces }) =>
        produces.some((partOfSpeech) =>
          profile.selects.includes(partOfSpeech),
        ) && parts.every(({ morphemeId }) => morphemeId !== profile.morphemeId),
    )
    .toSorted((a, b) => compareForms(a.form, b.form));
}

/** One part of a derivation with what the matches and the induced sense say of it; none when it is of neither. */
function describePart(
  part: Derivation["parts"][number],
  request: {
    affixes: readonly MatchedAffix[];
    definitions: ReadonlyMap<string, null | string>;
    profiles: readonly AffixSenseProfile[];
    roots: readonly MatchedRoot[];
  },
): CandidatePart[] {
  const affix = request.affixes.find(
    ({ morphemeId }) => morphemeId === part.morphemeId,
  );
  const profile = request.profiles.find(
    ({ senseId }) => senseId === part.senseId,
  );
  const root = request.roots.find(
    ({ morphemeId }) => morphemeId === part.morphemeId,
  );

  if (affix !== undefined && profile !== undefined) {
    return [
      {
        appliedSenseId: profile.senseId,
        definition: request.definitions.get(profile.senseId) ?? null,
        form: affix.form,
        gloss: affix.gloss,
        kind: profile.kind === "prefix" ? "prefix" : "suffix",
        matchedSenseId: affix.senseId,
        memberCount: affix.memberCount,
        morphemeId: affix.morphemeId,
        position: part.position,
        similarity: affix.similarity,
      },
    ];
  }

  return root === undefined
    ? []
    : [
        {
          appliedSenseId: null,
          definition: null,
          form: root.form,
          gloss: root.gloss,
          kind: "root",
          matchedSenseId: root.senseId,
          memberCount: null,
          morphemeId: root.morphemeId,
          position: part.position,
          similarity: root.similarity,
        },
      ];
}
