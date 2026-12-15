import { Injectable } from "@nestjs/common";

import { InferenceService } from "@codebase/inference";

import { distinctnessVerdictSchema } from "../../../prompt/prompt.constants";
import { PromptService } from "../../../prompt/prompt.service";
import { NO_TOKEN_USAGE } from "../../../research-graph/research-graph.constants";
import { AFFIRMATION_MAXIMUM_DISTINCTNESS_ROUNDS } from "../../affirmation-graph.constants";
import { FacetAssignmentService } from "../facet-assignment/facet-assignment.service";

import {
  DISTINCTNESS_IGNORED_WORDS,
  NEAR_DUPLICATE_OVERLAP,
} from "./distinctness.constants";

import type { Facet } from "../../../prompt/prompt.types";
import type { ModelCall } from "../../../research-graph/research-graph-call.types";
import type {
  AffirmationGraphState,
  AffirmationGraphUpdate,
} from "../../affirmation-graph-node.types";
import type {
  IdentifiedGrammar,
  StoredAffirmation,
} from "../../affirmation-graph.types";
import type { ClashRewriteInput } from "../grammar-branch/grammar-branch.types";
import type { ClashGroup, LineProfile } from "./distinctness.types";
import type { TokenUsage } from "@codebase/inference";

/** Checks the stored lines for ones that clash: a duplicate check, then a model judge. */
@Injectable()
export class DistinctnessService {
  // 🏗 Dependency Injection

  constructor(
    private readonly facetAssignment: FacetAssignmentService,
    private readonly inference: InferenceService,
    private readonly prompts: PromptService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The least-used facet for each rewrite, never one another line of its grammar has or is about to get. */
  private assignRewriteFacets(
    rewrites: readonly StoredAffirmation[],
    lines: readonly StoredAffirmation[],
    facetUsage: readonly { count: number; facetName: string }[],
  ): (string | undefined)[] {
    const usage = facetUsage.map((entry) => ({ ...entry }));
    const assigned: { facetName: string; grammarId: string }[] = [];

    return rewrites.map(({ grammarId, id }) => {
      const taken = [...lines.filter((line) => line.id !== id), ...assigned]
        .filter((line) => line.grammarId === grammarId)
        .flatMap(({ facetName }) => facetName ?? []);
      const [facetName] = this.facetAssignment.reserveFacets(usage, 1, taken);
      const entry = usage.find(
        (candidate) => candidate.facetName === facetName,
      );

      if (entry !== undefined) {
        entry.count += 1;
        assigned.push({ facetName: entry.facetName, grammarId });
      }

      return facetName;
    });
  }

  /** Joins the ids that share a pair or a group into components, each listed once. */
  private connectedIds(links: readonly (readonly string[])[]): string[][] {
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

  /** Counts the lines tagged with each facet, one entry per facet; untagged lines count for none. */
  private countFacetUsage(
    lines: readonly StoredAffirmation[],
    facets: readonly Facet[],
  ): { count: number; facetName: string }[] {
    return facets.map(({ name }) => ({
      count: lines.filter(({ facetName }) => facetName === name).length,
      facetName: name,
    }));
  }

  /** Groups lines with equal text or enough shared content words; groups close transitively, and a group's keeper is its earliest line. */
  private findNearDuplicateGroups(
    lines: readonly StoredAffirmation[],
  ): ClashGroup[] {
    const profiles = lines.map((line) => this.profileOf(line));
    const pairs: string[][] = [];

    profiles.forEach((first, firstIndex) => {
      profiles.slice(firstIndex + 1).forEach((second) => {
        if (this.isNearDuplicate(first, second)) {
          pairs.push([first.id, second.id]);
        }
      });
    });

    return this.connectedIds(pairs).flatMap((component) => {
      const members = profiles.filter(({ id }) => component.includes(id));
      const sameText =
        new Set(members.map(({ normalizedText }) => normalizedText)).size === 1;

      return this.groupOf(
        members.map(({ id }) => id),
        sameText ? "the same text" : "overlapping content words",
      );
    });
  }

  /** Lists the group under its first member as keeper; a group with no member is no group. */
  private groupOf(memberIds: readonly string[], reason: string): ClashGroup[] {
    const [keeperId] = memberIds;

    return keeperId === undefined ? [] : [{ keeperId, memberIds, reason }];
  }

  /** The id of the line a judge's number names; numbers count from 1, and one outside the list names no line. */
  private idOfLabel(
    lines: readonly StoredAffirmation[],
    label: number,
  ): string | undefined {
    return label < 1 ? undefined : lines.at(label - 1)?.id;
  }

  /** Whether two lines clash: equal once normalized, or their content words overlap enough. */
  private isNearDuplicate(first: LineProfile, second: LineProfile): boolean {
    return (
      first.normalizedText === second.normalizedText ||
      this.sharedShare(first.contentWords, second.contentWords) >=
        NEAR_DUPLICATE_OVERLAP
    );
  }

  /** Asks the judge which numbered lines clash and maps its numbers back to ids, dropping unknown ones. */
  private async judgeDistinctness(
    state: AffirmationGraphState,
    lines: readonly StoredAffirmation[],
    signal: AbortSignal | undefined,
  ): Promise<{ call: ModelCall; groups: ClashGroup[]; usage: TokenUsage }> {
    const messages = this.prompts.affirmationsJudgeDistinctness({
      lines,
      subject: state.subject,
    });
    const result = await this.inference.generateStructured(
      "analytical",
      distinctnessVerdictSchema,
      { input: messages, signal },
    );

    return {
      call: {
        answer: JSON.stringify(result.output),
        messages,
        stage: "check_distinctness",
        tier: "analytical",
        usage: result.usage,
      },
      groups: result.output.groups.map(
        ({ affirmationLabels, keeperLabel, reason }) => ({
          keeperId: this.idOfLabel(lines, keeperLabel) ?? "",
          memberIds: affirmationLabels.flatMap(
            (label) => this.idOfLabel(lines, label) ?? [],
          ),
          reason,
        }),
      ),
      usage: result.usage,
    };
  }

  /** The position of a line in the list, or past the end for an unknown id so it sorts last. */
  private lineIndex(lines: readonly StoredAffirmation[], id: string): number {
    const index = lines.findIndex((line) => line.id === id);

    return index === -1 ? lines.length : index;
  }

  /** Merges judged and deterministic groups: drops unknown ids and single-member groups, fixes keepers, joins groups sharing a line. */
  private mergeClashGroups(
    deterministic: readonly ClashGroup[],
    judged: readonly ClashGroup[],
    lines: readonly StoredAffirmation[],
  ): ClashGroup[] {
    const knownIds = new Set(lines.map(({ id }) => id));
    const sanitized = [...deterministic, ...judged]
      .flatMap((group) => this.sanitizeGroup(group, knownIds))
      .toSorted(
        (first, second) =>
          this.lineIndex(lines, first.keeperId) -
          this.lineIndex(lines, second.keeperId),
      );

    return this.connectedIds(
      sanitized.map(({ memberIds }) => [...memberIds]),
    ).flatMap((component) => {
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
    });
  }

  /** Lists a line's words without punctuation, and the content words among them. */
  private profileOf({ id, text }: StoredAffirmation): LineProfile {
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
  private sanitizeGroup(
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
  private sharedShare(
    first: ReadonlySet<string>,
    second: ReadonlySet<string>,
  ): number {
    const shared = [...first].filter((word) => second.has(word)).length;
    const combined = new Set([...first, ...second]).size;

    return combined === 0 ? 0 : shared / combined;
  }

  /** Lists the lines in grammar order, then by rank, so the earliest grammar's line is the first one a group keeps. */
  private sortInGrammarOrder(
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

  /** The judge's verdict, nothing for no lines, or its failure line when the call fails; an aborted run rethrows. */
  private async tryJudgeDistinctness(
    state: AffirmationGraphState,
    lines: readonly StoredAffirmation[],
    signal: AbortSignal | undefined,
  ): Promise<{
    failure: string | undefined;
    judgment:
      | Awaited<ReturnType<DistinctnessService["judgeDistinctness"]>>
      | undefined;
  }> {
    if (lines.length === 0) {
      return { failure: undefined, judgment: undefined };
    }

    try {
      return {
        failure: undefined,
        judgment: await this.judgeDistinctness(state, lines, signal),
      };
    } catch (error) {
      if (signal?.aborted) {
        throw error;
      }

      return {
        failure: `Distinctness judge failed: ${error instanceof Error ? error.message : String(error)}`,
        judgment: undefined,
      };
    }
  }

  // 🌎 Public Methods

  /** The distinctness check: groups clashing lines by a duplicate check, then the judge, and records the groups without rewriting them. */
  async checkDistinctness(
    state: AffirmationGraphState,
    signal?: AbortSignal,
  ): Promise<AffirmationGraphUpdate> {
    const lines = this.sortInGrammarOrder(
      state.storedAffirmations,
      state.grammars,
    );
    const deterministic = this.findNearDuplicateGroups(lines);
    const { failure, judgment } = await this.tryJudgeDistinctness(
      state,
      lines,
      signal,
    );
    const clashGroups = this.mergeClashGroups(
      deterministic,
      judgment?.groups ?? [],
      lines,
    );
    // A check past the last rewrite ends the loop, so whatever it still finds stays as known repeats.
    const endsLoop =
      state.distinctnessRounds + 1 > AFFIRMATION_MAXIMUM_DISTINCTNESS_ROUNDS;

    return {
      clashGroups,
      distinctnessRounds: state.distinctnessRounds + 1,
      knownRepeats: endsLoop ? clashGroups : [],
      modelCalls: judgment === undefined ? [] : [judgment.call],
      tokenUsage: judgment?.usage ?? NO_TOKEN_USAGE,
      validationFailures: failure === undefined ? [] : [failure],
    };
  }

  /** One rewrite input per non-keeper line of each clash group, each assigned its own facet. */
  clashRewriteInputs(state: AffirmationGraphState): ClashRewriteInput[] {
    const textOf = (id: string): string =>
      state.storedAffirmations.find((line) => line.id === id)?.text ?? "";
    const affirmations = state.storedAffirmations.map(({ id, text }) => ({
      id,
      text,
    }));
    const facetUsage = this.countFacetUsage(
      state.storedAffirmations,
      state.facets,
    );
    const rewrites = state.clashGroups.flatMap((group) =>
      group.memberIds
        .filter((id) => id !== group.keeperId)
        .map((id) => {
          const replacing = state.storedAffirmations.find(
            (line) => line.id === id,
          );
          const grammar = state.grammars.find(
            ({ id: grammarId }) => grammarId === replacing?.grammarId,
          );

          if (replacing === undefined || grammar === undefined) {
            throw new Error(`There is no stored affirmation with the id ${id}`);
          }

          return { grammar, group, replacing };
        }),
    );
    const assignedFacetNames = this.assignRewriteFacets(
      rewrites.map(({ replacing }) => replacing),
      state.storedAffirmations,
      facetUsage,
    );

    return rewrites.map(({ grammar, group, replacing }, position) => {
      return {
        affirmations,
        assignedFacetName: assignedFacetNames[position],
        avoid: group.memberIds
          .filter((memberId) => memberId !== replacing.id)
          .map((memberId) => textOf(memberId)),
        document: state.document,
        documentAnalysis: state.documentAnalysis,
        facets: state.facets,
        facetUsage,
        grammar,
        replacing,
        subject: state.subject,
      };
    });
  }
}
