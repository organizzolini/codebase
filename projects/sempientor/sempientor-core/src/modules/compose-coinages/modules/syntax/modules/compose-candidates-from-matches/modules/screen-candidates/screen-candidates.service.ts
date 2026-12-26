import { Injectable } from "@nestjs/common";

import { AFFIX_PARTS_OF_SPEECH } from "../../../../../../../discover-affixes/discover-affixes.constants";
import { TranscriptionsService } from "../../../../../../../survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service";
import { COMPOSABLE_ROOT } from "../../compose-candidates-from-matches.constants";

import type {
  MatchedAffix,
  MatchedRoot,
} from "../../../../../../../similar-senses/modules/match-morphemes/match-morphemes.types";
import type { SimilarSense } from "../../../../../../../similar-senses/similar-senses.types";
import type { Syllable } from "../../../../../../../survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.types";
import type {
  AffixSenseProfile,
  Derivation,
  PartDescription,
} from "../../../../../../compose-coinages.types";
import type { ComposeReadingsService } from "../../../../../compose-readings/compose-readings.service";
import type {
  CandidatePart,
  ComposedCandidate,
  ComposedCandidates,
  Neighbor,
  RawCandidate,
  ScreeningCounts,
  SimilarWordSense,
} from "../../compose-candidates-from-matches.types";

/**
 * Composes, screens and ranks candidates from what the queries read, with no database or model of its own.
 */
@Injectable()
export class ScreenCandidatesService {
  // 🏗 Dependency Injection

  constructor(private readonly transcriptionsService: TranscriptionsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The forms a profile may stack on: those it selects the part of speech of, not already carrying its affix. */
  private basesFor(
    profile: AffixSenseProfile,
    frontier: readonly Derivation[],
  ): Derivation[] {
    return frontier
      .filter(
        ({ parts, produces }) =>
          produces.some((partOfSpeech) =>
            profile.selects.includes(partOfSpeech),
          ) && parts.every(({ affixId }) => affixId !== profile.affixId),
      )
      .toSorted((a, b) =>
        this.transcriptionsService.compareText(a.form, b.form),
      );
  }

  /** One part of a derivation with what the matches and the induced sense say of it; none when it is of neither. */
  private describePart(
    part: Derivation["parts"][number],
    request: {
      affixes: readonly MatchedAffix[];
      definitions: ReadonlyMap<string, null | string>;
      profiles: readonly AffixSenseProfile[];
      roots: readonly MatchedRoot[];
    },
  ): CandidatePart[] {
    // A matched affix carries its affix id as its morpheme id.
    const affix = request.affixes.find(
      ({ morphemeId }) => morphemeId === part.affixId,
    );
    const profile = request.profiles.find(
      ({ senseId }) => senseId === part.senseId,
    );
    const root = request.roots.find(
      ({ morphemeId }) => morphemeId === part.rootId,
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

  // 🌎 Public Methods

  /** Splits a list into slices of at most `size`, in order. */
  public chunk<Item>(items: readonly Item[], size: number): Item[][] {
    return Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
      items.slice(index * size, (index + 1) * size),
    );
  }

  /** Orders profiles heaviest first, then by place and affix, so a form keeps its first derivation. */
  public compareProfiles(a: AffixSenseProfile, b: AffixSenseProfile): number {
    return (
      b.weight - a.weight ||
      a.position - b.position ||
      this.transcriptionsService.compareText(a.affixId, b.affixId)
    );
  }

  /** Applies affix senses to the roots they select, then to forms reached; a form keeps its first derivation. */
  public composeDerivations(request: {
    maximumDepth: number;
    profiles: readonly AffixSenseProfile[];
    readings: ComposeReadingsService;
    roots: readonly MatchedRoot[];
  }): Derivation[] {
    const { maximumDepth, profiles, readings, roots } = request;
    const bases = roots.filter(({ form }) => COMPOSABLE_ROOT.test(form));
    const reached = new Map<string, Derivation>();
    let frontier: readonly Derivation[] = [];

    for (let depth = 1; depth <= maximumDepth; depth += 1) {
      const next = new Map<string, Derivation>();

      for (const profile of profiles) {
        const derived =
          depth === 1
            ? readings.deriveCandidates(
                profile,
                bases.filter(({ partOfSpeech }) =>
                  profile.selects.includes(partOfSpeech),
                ),
              )
            : readings.stackCandidates(
                profile,
                this.basesFor(profile, frontier),
              );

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
  public countStages(
    candidates: readonly ComposedCandidate[],
    composedBeforeCap: number,
  ): ScreeningCounts {
    const unattested = candidates.filter(({ flags }) => !flags.attested);
    const sounding = unattested.filter(
      ({ flags }) => flags.belowFloor !== true,
    );

    return {
      afterForm: unattested.length,
      afterMeaning: sounding.filter(
        ({ flags }) => flags.blockedByMeaning !== true,
      ).length,
      afterPhonotactics: sounding.length,
      composed: candidates.length,
      composedBeforeCap,
      meaningChecked: candidates.filter(({ meaning }) => meaning !== null)
        .length,
    };
  }

  /** The result of a composition that reached nothing. */
  public emptyResult(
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
  public meanFit(parts: readonly CandidatePart[]): number {
    return (
      parts.reduce((sum, { similarity }) => sum + similarity, 0) / parts.length
    );
  }

  /** The text of a candidate's parts for the embedding, from the glosses and definitions it knows. */
  public partRows(candidate: RawCandidate): PartDescription[] {
    return candidate.parts.map((part) => ({
      definition: part.definition,
      form: part.form,
      glosses: part.kind === "root" ? [part.gloss] : [],
      kind: part.kind,
    }));
  }

  /** The candidates a composition reached, each with its parts, fit and productivity, best fit first. */
  public rankCandidates(request: {
    affixes: readonly MatchedAffix[];
    definitions: ReadonlyMap<string, null | string>;
    derivations: readonly Derivation[];
    profiles: readonly AffixSenseProfile[];
    roots: readonly MatchedRoot[];
  }): RawCandidate[] {
    return request.derivations
      .map(({ form, parts }): RawCandidate => {
        const described = parts.flatMap((part) =>
          this.describePart(part, request),
        );
        const weights = request.profiles
          .filter(({ senseId }) =>
            parts.some((part) => part.senseId === senseId),
          )
          .map(({ weight }) => weight);

        return {
          fit: this.meanFit(described),
          form,
          parts: described,
          productivity: Math.min(...weights),
        };
      })
      .toSorted(
        (a, b) =>
          b.fit - a.fit ||
          a.parts.length - b.parts.length ||
          this.transcriptionsService.compareText(a.form, b.form),
      );
  }

  /** The senses of other words nearest a candidate, best first, with their similarity; its own roots and affix entries are no blocker. */
  public selectNeighbors(request: {
    count: number;
    rootForms: readonly string[];
    senses: readonly Neighbor[];
    similar: readonly SimilarSense[];
  }): SimilarWordSense[] {
    const similarity = new Map(
      request.similar.map(({ senseId, similarity: value }) => [senseId, value]),
    );

    return this.withoutRootsAndAffixes(
      request.senses,
      request.rootForms,
      request.count,
    ).map((sense) => ({
      ...sense,
      similarity: similarity.get(sense.senseId) ?? 0,
    }));
  }

  /** The parts said in order, each by its first clean transcription, joined at the morpheme boundary; undefined if one has none. */
  public transcribe(
    parts: readonly CandidatePart[],
    pronunciations: ReadonlyMap<string, readonly string[]>,
  ): undefined | { syllables: Syllable[]; transcription: string } {
    const said: { ipa: string; syllables: Syllable[] }[] = [];

    for (const { matchedSenseId } of parts) {
      const found = (pronunciations.get(matchedSenseId) ?? [])
        .map((ipa) => ({
          ipa,
          syllables: this.transcriptionsService.parseTranscription(ipa),
        }))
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

  /** The first `count` neighbor senses that are of neither a word spelled as one of the roots nor an affix entry. */
  public withoutRootsAndAffixes(
    neighbors: readonly Neighbor[],
    rootForms: readonly string[],
    count: number,
  ): Neighbor[] {
    const roots = new Set(rootForms);

    return neighbors
      .filter(
        ({ lemma, partOfSpeech }) =>
          !roots.has(lemma.toLowerCase()) &&
          !AFFIX_PARTS_OF_SPEECH.includes(partOfSpeech),
      )
      .slice(0, count);
  }
}
