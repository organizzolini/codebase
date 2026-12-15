import { Injectable } from "@nestjs/common";

import { InferenceService } from "@codebase/inference";

import { facetAssignmentSchema } from "../../../prompt/prompt.constants";
import { PromptService } from "../../../prompt/prompt.service";
import { NO_TOKEN_USAGE } from "../../../research-graph/research-graph.constants";
import {
  AFFIRMATIONS_PER_GRAMMAR,
  FACET_ASSIGNMENT_TIMEOUT_MILLISECONDS,
} from "../../affirmation-graph.constants";

import type { Facet } from "../../../prompt/prompt.types";
import type {
  AffirmationGraphState,
  AffirmationGraphUpdate,
} from "../../affirmation-graph-node.types";

/** Matches the subject's facets to the grammars with one model call, then repairs the answer so every grammar gets three distinct facets. */
@Injectable()
export class FacetAssignmentService {
  // 🏗 Dependency Injection

  constructor(
    private readonly inference: InferenceService,
    private readonly prompts: PromptService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The facets a number list names: numbers count from 1, and an unknown number or a repeat is dropped, and only three stay. */
  private facetsOfLabels(
    labels: readonly number[],
    facets: readonly Facet[],
  ): Facet[] {
    const named = labels.flatMap((label) =>
      label < 1 ? [] : facets.slice(label - 1, label),
    );

    return [...new Set(named)].slice(0, AFFIRMATIONS_PER_GRAMMAR);
  }

  /** Fills each grammar to three with the least-used facets, never letting two grammars share a second facet while another facet will do. */
  private fillMissing(
    kept: readonly (readonly Facet[])[],
    facets: readonly Facet[],
  ): Facet[][] {
    if (facets.length === 0) {
      throw new Error("There are no facets to assign");
    }

    const grammars = kept.map((own) => [...own]);
    const usage = facets.map(({ name }) => ({
      count: grammars.flat().filter((facet) => facet.name === name).length,
      facetName: name,
    }));

    for (const [index, filled] of grammars.entries()) {
      while (filled.length < AFFIRMATIONS_PER_GRAMMAR) {
        const own = filled.map(({ name }) => name);
        const name =
          this.reserveFacets(usage, 1, [
            ...own,
            ...this.sharingFacets(grammars, index),
          ])[0] ??
          this.reserveFacets(usage, 1, own)[0] ??
          this.reserveFacets(usage, 1)[0];
        const facet = facets.find((candidate) => candidate.name === name);
        const entry = usage.find(({ facetName }) => facetName === name);

        if (facet === undefined || entry === undefined) {
          break;
        }

        filled.push(facet);
        entry.count += 1;
      }
    }

    return grammars;
  }

  /** Maps the answer's numbers back to facets per grammar, dropping one that would share a second facet with an earlier grammar. */
  private keptFacets(
    assignments: readonly { facetLabels: number[]; grammarLabel: number }[],
    facets: readonly Facet[],
    grammarCount: number,
  ): Facet[][] {
    const kept: Facet[][] = [];

    for (let grammar = 1; grammar <= grammarCount; grammar += 1) {
      const first = assignments.find(
        ({ grammarLabel }) => grammarLabel === grammar,
      );
      const own: Facet[] = [];

      for (const facet of this.facetsOfLabels(
        first?.facetLabels ?? [],
        facets,
      )) {
        const candidate = new Set([...own, facet]);

        if (
          kept.every(
            (earlier) =>
              earlier.filter((shared) => candidate.has(shared)).length < 2,
          )
        ) {
          own.push(facet);
        }
      }

      kept.push(own);
    }

    return kept;
  }

  /** The facets of every other grammar that already shares one with this grammar: taking any of them would share a second. */
  private sharingFacets(
    grammars: readonly (readonly Facet[])[],
    index: number,
  ): string[] {
    const own = grammars[index] ?? [];

    return grammars
      .filter(
        (other, position) =>
          position !== index && other.some((facet) => own.includes(facet)),
      )
      .flatMap((other) => other.map(({ name }) => name));
  }

  // 🌎 Public Methods

  /** The `assign_facets` node: asks which facets each grammar gets, repairs the answer, and fills every grammar by least use when the call fails. */
  async assignFacets(
    state: AffirmationGraphState,
    signal?: AbortSignal,
  ): Promise<AffirmationGraphUpdate> {
    const messages = this.prompts.affirmationsAssignFacets({
      facets: state.facets,
      facetsPerGrammar: AFFIRMATIONS_PER_GRAMMAR,
      grammars: state.grammars,
      subject: state.subject,
    });

    try {
      const result = await this.inference.generateStructured(
        "analytical",
        facetAssignmentSchema,
        {
          input: messages,
          signal,
          timeoutMilliseconds: FACET_ASSIGNMENT_TIMEOUT_MILLISECONDS,
        },
      );

      return {
        grammarFacets: this.fillMissing(
          this.keptFacets(
            result.output.assignments,
            state.facets,
            state.grammars.length,
          ),
          state.facets,
        ),
        modelCalls: [
          {
            answer: JSON.stringify(result.output),
            messages,
            stage: "assign_facets",
            tier: "analytical",
            usage: result.usage,
          },
        ],
        tokenUsage: result.usage,
      };
    } catch (error) {
      if (signal?.aborted) {
        throw error;
      }

      return {
        grammarFacets: this.fillMissing(
          state.grammars.map(() => []),
          state.facets,
        ),
        tokenUsage: NO_TOKEN_USAGE,
        validationFailures: [
          `Facet assignment failed: ${error instanceof Error ? error.message : String(error)}`,
        ],
      };
    }
  }

  /** One facet name per slot: each takes the least-used left that is not excluded, first in facet order, and counts as one more use. */
  reserveFacets(
    facetUsage: readonly { count: number; facetName: string }[],
    count: number,
    excluded: readonly string[] = [],
  ): (string | undefined)[] {
    const counts = facetUsage.map((usage) => ({ ...usage }));

    return Array.from({ length: count }, () => {
      // A stable sort keeps facet order among equal counts.
      const least = counts
        .filter(({ facetName }) => !excluded.includes(facetName))
        .toSorted((first, second) => first.count - second.count)[0];

      if (least !== undefined) {
        least.count += 1;
      }

      return least?.facetName;
    });
  }
}
