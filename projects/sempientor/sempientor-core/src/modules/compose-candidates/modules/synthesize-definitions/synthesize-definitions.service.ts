import { Inject, Injectable } from "@nestjs/common";
import { ZodError } from "zod";

import { InferenceMissError } from "@codebase/inference";

import { MODEL } from "../../../model/model.constants";
import { MAX_DEFINITION_LENGTH } from "../define-coinages/define-coinages.constants";

import {
  MAX_ALTERNATIVES,
  MAX_COMMENTARY_LENGTH,
  MAX_SENSE_LENGTH,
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

import type { Model } from "../../../model/model.types";
import type {
  AffixSense,
  MorphemeInSequence,
  MorphemeSequence,
  WordSense,
} from "../../compose-candidates.types";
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

  constructor(@Inject(MODEL) private readonly model: Model) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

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

    return `<morpheme n="${index + 1}" kind="${this.plain(morpheme.kind)}" form="${this.plain(morpheme.form)}">\n${lines.join("\n")}\n</morpheme>`;
  }

  /** One sense as a line: a dictionary gloss with its part of speech, or an induced definition. */
  private describeSense(sense: AffixSense | WordSense): string {
    if (sense.source === "lexicon") {
      return `(${this.plain(sense.partOfSpeech)}) ${this.clip(this.plain(sense.gloss))}`;
    }

    return sense.definition === null
      ? `no definition induced (${sense.members} attested uses)`
      : `${this.clip(this.plain(sense.definition))} (${sense.members} attested uses)`;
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

  // 🌎 Public Methods

  /** One entry of a reply as a synthesis within the caps, or the reason it is not one. */
  checkEntry(entry: unknown): CheckedSynthesis {
    const parsed = synthesisEntrySchema.safeParse(entry);

    if (!parsed.success) return { reason: SYNTHESIS_FAILURE_REASONS.invalid };

    const { alternatives, commentary, partOfSpeech, primary } = parsed.data;
    const one = this.oneLine(primary);
    const note = this.oneLine(commentary);
    const others = alternatives.map((alternative) => this.oneLine(alternative));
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

  /** The text cut to the sense cap, with an ellipsis when it was cut. */
  clip(text: string): string {
    return text.length > MAX_SENSE_LENGTH
      ? `${text.slice(0, MAX_SENSE_LENGTH)}…`
      : text;
  }

  /** Each reading's first entry in the reply, by index; a reading it does not name stays undefined. */
  interpretReply(
    output: z.output<typeof synthesisReplySchema>,
    size: number,
  ): unknown[] {
    return this.placeEntries(output.sequences, size, this.numberOf.bind(this));
  }

  /** The text on one line with its whitespace collapsed, trimmed. */
  oneLine(text: string): string {
    return text.replaceAll(/\s+/gu, " ").trim();
  }

  /** The entries placed by the 0-based index their number names, the first for each; one naming no place in `size` is dropped. */
  placeEntries(
    entries: readonly unknown[],
    size: number,
    placeOf: (entry: unknown) => number,
  ): unknown[] {
    const named = Array.from({ length: size }, (): unknown => undefined);

    for (const entry of entries) {
      const index = placeOf(entry) - 1;

      if (index >= 0 && index < size && named[index] === undefined) {
        named[index] = entry;
      }
    }

    return named;
  }

  /** The text on one line with no angle brackets or quotes, so it cannot open or close a tag or attribute. */
  plain(text: string): string {
    return this.oneLine(text.replaceAll(/[<>"]/gu, ""));
  }

  /** The generation model's name; an unset variable (a `ZodError`) becomes the module's configuration error, so no request is spent on it. */
  readModelName(
    model: Model,
    configurationError: (cause: unknown) => Error,
  ): string {
    try {
      return model.generationModel;
    } catch (error) {
      if (error instanceof ZodError) throw configurationError(error);

      throw error;
    }
  }

  /** A reading's entry as a synthesis, or the reason it has none: no usable reply, no entry, or an entry that fails its checks. */
  settle(
    named: readonly unknown[] | undefined,
    sequence: number,
  ): CheckedSynthesis {
    return this.settleEntry(named, sequence, {
      check: this.checkEntry.bind(this),
      reasons: SYNTHESIS_FAILURE_REASONS,
    });
  }

  /** An entry's checked result, or the reason it has none: no usable reply, no entry at its place, or what its check says. */
  settleEntry<Checked>(
    named: readonly unknown[] | undefined,
    index: number,
    rule: {
      readonly check: (entry: unknown) => Checked;
      readonly reasons: { readonly badReply: string; readonly missing: string };
    },
  ): Checked | { readonly reason: string } {
    if (named === undefined) return { reason: rule.reasons.badReply };

    const entry = named[index];

    return entry === undefined
      ? { reason: rule.reasons.missing }
      : rule.check(entry);
  }

  /** The model's structured reply, or nothing when it fits no schema; any other error becomes the module's model error. */
  async structuredReply<Output extends Record<string, unknown>>(
    model: Model,
    request: {
      readonly prompt: string;
      readonly schema: z.ZodType<Output>;
      readonly tier: Parameters<Model["generateStructured"]>[0];
    },
    modelError: (cause: unknown) => Error,
  ): Promise<Output | undefined> {
    try {
      const { output } = await model.generateStructured(
        request.tier,
        request.schema,
        request.prompt,
      );

      return output;
    } catch (error) {
      if (error instanceof ZodError || error instanceof InferenceMissError) {
        return undefined;
      }

      throw modelError(error);
    }
  }

  /** The request: the instructions, the word, then each reading in its own numbered tag. */
  synthesisPrompt(
    word: string,
    sequences: readonly MorphemeSequence[],
  ): string {
    return [
      SYNTHESIZE_INSTRUCTIONS,
      `<word>${this.plain(word)}</word>`,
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

    const model = this.readModelName(
      this.model,
      (cause) => new SynthesisConfigurationError(cause),
    );
    const reply = await this.structuredReply(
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
