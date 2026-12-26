import { Injectable } from "@nestjs/common";
import { ZodError } from "zod";

import { InferenceMissError } from "@codebase/inference";

import {
  MAX_SENSE_LENGTH,
  synthesisEntrySchema,
} from "../../synthesize-definitions.constants";

import type { Model } from "../../../../../../../model/model.types";
import type { z } from "zod";

/**
 * Asks a model for a structured reply, and checks each entry it answers.
 */
@Injectable()
export class ReadRepliesService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** The text cut to the sense cap, with an ellipsis when it was cut. */
  public clip(text: string): string {
    return text.length > MAX_SENSE_LENGTH
      ? `${text.slice(0, MAX_SENSE_LENGTH)}…`
      : text;
  }

  /** The number an entry names, or 0 when it names none. */
  public numberOf(entry: unknown): number {
    const parsed = synthesisEntrySchema
      .pick({ sequence: true })
      .safeParse(entry);

    return parsed.success ? parsed.data.sequence : 0;
  }

  /** The text on one line with its whitespace collapsed, trimmed. */
  public oneLine(text: string): string {
    return text.replaceAll(/\s+/gu, " ").trim();
  }

  /** The entries placed by the 0-based index their number names, the first for each; one naming no place in `size` is dropped. */
  public placeEntries(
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
  public plain(text: string): string {
    return this.oneLine(text.replaceAll(/[<>"]/gu, ""));
  }

  /** The generation model's name; an unset variable (a `ZodError`) becomes the module's configuration error, so no request is spent on it. */
  public readModelName(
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

  /** An entry's checked result, or the reason it has none: no usable reply, no entry at its place, or what its check says. */
  public settleEntry<Checked>(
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
  public async structuredReply<Output extends Record<string, unknown>>(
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
}
