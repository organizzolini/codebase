import { Inject, Injectable } from "@nestjs/common";

import { MODEL } from "../../../../../model/model.constants";
import { ModelRepliesService } from "../../../../../model/modules/model-replies/model-replies.service";
import { MAX_DEFINITION_LENGTH } from "../../../define-coinages/define-coinages.constants";

import {
  MAX_ALTERNATIVES,
  MAX_COMMENTARY_LENGTH,
  MAX_SENSES_SHOWN,
  SYNTHESIS_FAILURE_REASONS,
  SynthesisConfigurationError,
  synthesisEntrySchema,
  SynthesisModelError,
  synthesisReplySchema,
  SYNTHESIZE_INSTRUCTIONS,
  SYNTHESIZE_TIER,
  synthesizeDefinitionsInputSchema,
} from "./synthesize-definitions.constants";

import type { Model } from "../../../../../model/model.types";
import type {
  AffixSense,
  MorphemeInSequence,
  MorphemeSequence,
  WordSense,
} from "../morphemize-word/morphemize-word.types";
import type {
  CheckedSynthesis,
  SynthesisFailure,
  SynthesizedDefinitions,
  SynthesizeDefinitionsInput,
  SynthesizedSequence,
} from "./synthesize-definitions.types";
import type { z } from "zod";

/**
 * Infers definitions, a part of speech and commentary for a word from the
 * senses of its morphemes, in one model request. It reads and writes no
 * database; the sequences it is given are the whole of its evidence.
 */
@Injectable()
export class SynthesizeDefinitionsService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(MODEL) private readonly model: Model,
    private readonly modelRepliesService: ModelRepliesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** One entry of a reply as a synthesis within the caps, or the reason it is not one. */
  private checkEntry(entry: unknown): CheckedSynthesis {
    const parsed = synthesisEntrySchema.safeParse(entry);

    if (!parsed.success) return { reason: SYNTHESIS_FAILURE_REASONS.invalid };

    const { alternatives, commentary, partOfSpeech, primary } = parsed.data;
    const one = this.modelRepliesService.oneLine(primary);
    const note = this.modelRepliesService.oneLine(commentary);
    const others = alternatives.map((alternative) =>
      this.modelRepliesService.oneLine(alternative),
    );
    const reason = this.problem(one, note, others);

    if (reason !== undefined) return { reason };

    // A repeat of the primary, or of another alternative, adds nothing.
    const distinct = [...new Set(others)].filter(
      (other) => other !== "" && other.toLowerCase() !== one.toLowerCase(),
    );

    return {
      synthesis: {
        alternatives: distinct.slice(0, MAX_ALTERNATIVES),
        commentary: note,
        partOfSpeech,
        primary: one,
      },
    };
  }

  /** A morpheme with its form, kind and the senses shown, or the statement that none is known. */
  private describeMorpheme(
    morpheme: MorphemeInSequence,
    index: number,
  ): string {
    const shown = morpheme.senses.slice(0, MAX_SENSES_SHOWN);
    const lines =
      shown.length === 0
        ? ["- no sense known"]
        : shown.map((sense) => `- ${this.describeSense(sense)}`);

    return `<morpheme n="${index + 1}" kind="${this.modelRepliesService.plain(morpheme.kind)}" form="${this.modelRepliesService.plain(morpheme.form)}">\n${lines.join("\n")}\n</morpheme>`;
  }

  /** One sense as a line: a dictionary gloss with its part of speech, or an induced definition. */
  private describeSense(sense: AffixSense | WordSense): string {
    if (sense.source === "lexicon") {
      return `(${this.modelRepliesService.plain(sense.partOfSpeech)}) ${this.modelRepliesService.clip(this.modelRepliesService.plain(sense.gloss))}`;
    }

    return sense.definition === null
      ? `no definition induced (${sense.members} attested uses)`
      : `${this.modelRepliesService.clip(this.modelRepliesService.plain(sense.definition))} (${sense.members} attested uses)`;
  }

  /** Each reading's first entry in the reply, by index; a reading it does not name stays undefined. */
  private interpretReply(
    output: z.output<typeof synthesisReplySchema>,
    size: number,
  ): unknown[] {
    return this.modelRepliesService.placeEntries(
      output.sequences,
      size,
      (entry) => this.numberOf(entry),
    );
  }

  /** The number an entry names, or 0 when it names none. */
  private numberOf(entry: unknown): number {
    const parsed = synthesisEntrySchema
      .pick({ sequence: true })
      .safeParse(entry);

    return parsed.success ? parsed.data.sequence : 0;
  }

  /** Why the fields cannot be kept, or undefined when each is written, within its cap and free of angle brackets. */
  private problem(
    primary: string,
    commentary: string,
    alternatives: readonly string[],
  ): string | undefined {
    const all = [primary, commentary, ...alternatives];

    if (all.some((field) => /[<>]/u.test(field)))
      return SYNTHESIS_FAILURE_REASONS.markup;

    if (primary === "" || commentary === "")
      return SYNTHESIS_FAILURE_REASONS.empty;

    const tooLong =
      commentary.length > MAX_COMMENTARY_LENGTH ||
      [primary, ...alternatives].some(
        (field) => field.length > MAX_DEFINITION_LENGTH,
      );

    return tooLong ? SYNTHESIS_FAILURE_REASONS.tooLong : undefined;
  }

  /** A reading's entry as a synthesis, or the reason it has none: no usable reply, no entry, or an entry that fails its checks. */
  private settle(
    named: readonly unknown[] | undefined,
    sequence: number,
  ): CheckedSynthesis {
    return this.modelRepliesService.settleEntry(named, sequence, {
      check: (entry) => this.checkEntry(entry),
      reasons: SYNTHESIS_FAILURE_REASONS,
    });
  }

  // 🌎 Public Methods

  /** The request: the instructions, the word, then each reading in its own numbered tag. */
  public synthesisPrompt(
    word: string,
    sequences: readonly MorphemeSequence[],
  ): string {
    return [
      SYNTHESIZE_INSTRUCTIONS,
      `<word>${this.modelRepliesService.plain(word)}</word>`,
      ...sequences.map(
        (sequence, index) =>
          `<reading n="${index + 1}" source="${sequence.stated ? "stated by an etymology" : "spelled by peeling affixes"}">\n${sequence.morphemes
            .map((morpheme, place) => this.describeMorpheme(morpheme, place))
            .join("\n")}\n</reading>`,
      ),
    ].join("\n\n");
  }

  /** Infers a synthesis for each of the top sequences with one request; none is sent for a word with no sequence. */
  async synthesizeDefinitions(
    input: SynthesizeDefinitionsInput,
  ): Promise<SynthesizedDefinitions> {
    const { limit, word } = synthesizeDefinitionsInputSchema.parse(input);
    const kept: readonly MorphemeSequence[] = input.sequences.slice(0, limit);

    if (kept.length === 0) {
      return {
        failed: [],
        model: null,
        outcome: "no-sequences",
        requests: 0,
        synthesized: [],
        version: null,
        word,
      };
    }

    const model = this.modelRepliesService.readModelName(
      this.model,
      (cause) => new SynthesisConfigurationError(cause),
    );
    const reply = await this.modelRepliesService.structuredReply(
      this.model,
      {
        prompt: this.synthesisPrompt(word, kept),
        schema: synthesisReplySchema,
        tier: SYNTHESIZE_TIER,
      },
      (cause) => new SynthesisModelError(cause),
    );
    const named =
      reply === undefined ? undefined : this.interpretReply(reply, kept.length);
    const synthesized: SynthesizedSequence[] = [];
    const failed: SynthesisFailure[] = [];

    for (const sequence of kept.keys()) {
      const settled = this.settle(named, sequence);

      if ("synthesis" in settled) {
        synthesized.push({ ...settled.synthesis, sequence });
      } else {
        failed.push({ reason: settled.reason, sequence });
      }
    }

    return {
      failed,
      model,
      outcome: "synthesized",
      requests: 1,
      synthesized,
      version: this.model.generationVersion,
      word,
    };
  }
}
