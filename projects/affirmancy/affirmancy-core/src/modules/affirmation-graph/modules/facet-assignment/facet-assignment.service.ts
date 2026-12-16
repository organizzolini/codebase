import { Injectable } from "@nestjs/common";

import { InferenceService } from "@codebase/inference";

import { facetAssignmentSchema } from "../../../prompt/prompt.constants";
import { PromptService } from "../../../prompt/prompt.service";
import { NO_TOKEN_USAGE } from "../../../research-graph/research-graph.constants";
import { AFFIRMATIONS_PER_GRAMMAR } from "../../affirmation-graph.constants";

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

  /** Hands facets to grammars round-robin: affirmation `i` gets facet `i % facets.length`. */
  private assignRoundRobin(
    facets: readonly Facet[],
    grammarCount: number,
  ): Facet[][] {
    if (facets.length === 0) {
      throw new Error("There are no facets to assign");
    }

    const cycled = Array.from(
      { length: grammarCount * AFFIRMATIONS_PER_GRAMMAR },
      (_affirmation, index) => index % facets.length,
    ).flatMap((position) => facets.slice(position, position + 1));

    return Array.from({ length: grammarCount }, (_grammar, grammar) =>
      cycled.slice(
        grammar * AFFIRMATIONS_PER_GRAMMAR,
        (grammar + 1) * AFFIRMATIONS_PER_GRAMMAR,
      ),
    );
  }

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

  /** Fills each grammar up to three facets with the least-used ones, counting every grammar's facets so far. */
  private fillMissing(
    kept: readonly (readonly Facet[])[],
    facets: readonly Facet[],
  ): Facet[][] {
    const usage = facets.map(({ name }) => ({
      count: kept.flat().filter((facet) => facet.name === name).length,
      facetName: name,
    }));

    return kept.map((own) => {
      const filled = [...own];

      while (filled.length < AFFIRMATIONS_PER_GRAMMAR) {
        const [fresh] = this.reserveFacets(
          usage,
          1,
          filled.map((candidate) => candidate.name),
        );
        // With every facet already in the grammar, the least-used one repeats.
        const [name] =
          fresh === undefined ? this.reserveFacets(usage, 1) : [fresh];
        const facet = facets.find((candidate) => candidate.name === name);
        const entry = usage.find(({ facetName }) => facetName === name);

        if (facet === undefined || entry === undefined) {
          break;
        }

        filled.push(facet);
        entry.count += 1;
      }

      return filled;
    });
  }

  /** Maps the answer's numbers back to facets, one list per grammar; a grammar the answer missed or listed again gets nothing from the repeat. */
  private keptFacets(
    assignments: readonly { facetLabels: number[]; grammarLabel: number }[],
    facets: readonly Facet[],
    grammarCount: number,
  ): Facet[][] {
    return Array.from({ length: grammarCount }, (_grammar, index) => {
      const first = assignments.find(
        ({ grammarLabel }) => grammarLabel === index + 1,
      );

      return first === undefined
        ? []
        : this.facetsOfLabels(first.facetLabels, facets);
    });
  }

  // 🌎 Public Methods

  /** The `assign_facets` node: asks which facets each grammar gets, repairs the answer, and falls back to round-robin when the call fails. */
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
        { input: messages, signal },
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
        grammarFacets: this.assignRoundRobin(
          state.facets,
          state.grammars.length,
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
