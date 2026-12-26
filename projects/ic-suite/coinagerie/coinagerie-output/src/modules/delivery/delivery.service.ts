import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { JsonService } from "../json/json.service";
import { MarkdownService } from "../markdown/markdown.service";
import { ReconciliationService } from "../reconciliation/reconciliation.service";

import type {
  DeliverArguments,
  DeliveryDestination,
  DeliveryResult,
  GlossaryFormatHandler,
  ReadDestination,
} from "./delivery.types";
import type { Glossary, GlossaryDifference } from "@coinagerie/interface";

/**
 * Checks and writes every configured glossary destination.
 *
 * Every destination is parsed before any is written, so one unreadable file
 * leaves all untouched. Destinations are independent; no definition is copied
 * between them.
 */
@Injectable()
export class DeliveryService {
  // 🏗 Dependency Injection

  constructor(
    private readonly reconciliationService: ReconciliationService,
    jsonService: JsonService,
    markdownService: MarkdownService,
  ) {
    this.handlers = { json: jsonService, markdown: markdownService };
  }

  // 🔐 Private Fields

  /** Format per destination type, so new types must register one. */
  private readonly handlers: Readonly<
    Record<DeliveryDestination["type"], GlossaryFormatHandler>
  >;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What a destination's file holds once written with exactly the words. */
  private contentFor(read: ReadDestination, words: string[]): string {
    return this.handlerFor(read.destination).write({
      content: read.content,
      destination: read.destination,
      glossary: this.reconciliationService.reconcile(words, read.glossary),
    });
  }

  /** How one read destination differs from the vocabulary. */
  private differenceOf(
    read: ReadDestination,
    words: string[],
  ): GlossaryDifference {
    return {
      ...this.reconciliationService.findDisagreement(words, read.glossary),
      path: read.destination.path,
      type: read.destination.type,
    };
  }

  /** The format a destination is written in. */
  private handlerFor(destination: DeliveryDestination): GlossaryFormatHandler {
    return this.handlers[destination.type];
  }

  /** Reads and parses every destination, throwing before anything is written. */
  private readAll(destinations: DeliveryDestination[]): ReadDestination[] {
    return destinations.map((destination) => {
      const content = existsSync(destination.path)
        ? readFileSync(destination.path, "utf8")
        : undefined;
      const glossary =
        this.handlerFor(destination).read(content, destination.path) ??
        new Map<string, string>();

      return { content, destination, glossary };
    });
  }

  // 🌎 Public Methods

  /**
   * How each destination differs from the vocabulary, writing nothing. A
   * destination that does not exist yet is missing every word.
   */
  check(args: DeliverArguments): GlossaryDifference[] {
    return this.readAll(args.destinations).map((read) =>
      this.differenceOf(read, args.words),
    );
  }

  /**
   * The definition the destinations give each word they list, the first that
   * has one winning. Throws `MalformedGlossaryError` as a check does.
   */
  readDefinitions(destinations: DeliveryDestination[]): Glossary {
    const definitions = new Map<string, string>();

    for (const { glossary } of this.readAll(destinations)) {
      for (const [word, definition] of glossary) {
        definitions.set(word, definitions.get(word) || definition);
      }
    }

    return definitions;
  }

  /**
   * Rewrites every destination to exactly the vocabulary, keeping definitions still in use. Untouched when already exact, so a second write changes nothing.
   */
  write(args: DeliverArguments): DeliveryResult[] {
    return this.readAll(args.destinations).map((read) => {
      const content = this.contentFor(read, args.words);
      const written = content !== read.content;

      if (written) {
        mkdirSync(path.dirname(read.destination.path), { recursive: true });
        writeFileSync(read.destination.path, content);
      }

      return { ...this.differenceOf(read, args.words), written };
    });
  }
}
