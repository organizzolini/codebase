import { Inject, Injectable } from "@nestjs/common";
import { DiscoveryService } from "@nestjs/core";

import { CodeService } from "@codebase/meanderaw-core";

import {
  ATTRIBUTE_KEY_SET,
  ATTRIBUTE_KEYS,
  AttributeRegistryError,
  BOOLEAN_ATTRIBUTE_KEY_SET,
  BOOLEAN_ATTRIBUTE_KEYS,
  IS_REDUCIBLE_CATALOG_ENTRY,
  NUMERIC_ATTRIBUTE_KEYS,
  PATTERN_ATTRIBUTE_KEY_SET,
} from "./attributes.constants";
import { AttributeContextService } from "./modules/attribute-context/attribute-context.service";
import { AttributeExpressionsService } from "./modules/attribute-expressions/attribute-expressions.service";
import { TileCrossingComponentDeltaCountAttributeService } from "./modules/path-utilities/modules/tile-crossing-component-delta-count-attribute/tile-crossing-component-delta-count-attribute.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeKey,
  AttributeMetadata,
  Attributes,
  AttributeValue,
  AttributeValueType,
  BooleanAttributeKey,
  CandidateEvaluator,
  NumericAttributeRecord,
  StoredAttributes,
} from "./attributes.types";
import type { Code, CodeObject } from "@codebase/meanderaw-core";
import type { CharacteristicRecord } from "@codebase/meanderaw-db";
import type { OnApplicationBootstrap } from "@nestjs/common";

/**
 * Fills one {@link Attributes} record per Code: measured by the evaluators it
 * discovers through Nest's `DiscoveryService`, then combined by their trees.
 *
 * It also reduces a record to the sparse map a meander row stores.
 */
@Injectable()
export class AttributesService implements OnApplicationBootstrap {
  // 🏗 Dependency Injection

  constructor(
    @Inject(CodeService)
    private readonly codeService: CodeService,
    @Inject(AttributeContextService)
    private readonly contextService: AttributeContextService,
    @Inject(DiscoveryService)
    private readonly discoveryService: DiscoveryService,
    @Inject(AttributeExpressionsService)
    private readonly expressionsService: AttributeExpressionsService,
    @Inject(TileCrossingComponentDeltaCountAttributeService)
    private readonly tileCrossingComponentDeltaCountService: TileCrossingComponentDeltaCountAttributeService,
  ) {
    this.combined = new Map(
      expressionsService.metadata().map((metadata) => [metadata.key, metadata]),
    );
  }

  // 🔐 Private Fields

  /** The catalog entries of the attributes trees define, by key. */
  private readonly combined: ReadonlyMap<string, AttributeMetadata>;

  /** Evaluators in key-list order, found at boot or lazily. */
  private registered: readonly AttributeEvaluator[] | undefined;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Throws unless every key holds a value of the type its key list promises, naming the first that does not. */
  private assertAttributes(
    values: Readonly<Record<string, AttributeValue>>,
  ): asserts values is Attributes {
    const mismatch = ATTRIBUTE_KEYS.find(
      (key) => typeof values[key] !== this.valueTypeOf(key),
    );

    if (mismatch !== undefined) {
      throw new AttributeRegistryError(
        `Attribute "${mismatch}" computed ${typeof values[mismatch]}, but its key promises ${this.valueTypeOf(mismatch)}`,
      );
    }
  }

  /**
   * The evaluator candidates a discovered provider holds: itself when evaluator-shaped,
   * or each evaluator-shaped member of a group such as a letter service.
   */
  private candidates(instance: unknown): readonly CandidateEvaluator[] {
    if (this.isCandidateEvaluator(instance)) return [instance];
    if (!this.isCandidateGroup(instance)) return [];

    return instance.evaluators.filter((member) =>
      this.isCandidateEvaluator(member),
    );
  }

  /** Every discovered evaluator, lone or grouped, checked against the key lists and ordered by them. */
  private discover(): readonly AttributeEvaluator[] {
    const providers: readonly { readonly instance: unknown }[] =
      this.discoveryService.getProviders();
    const byKey = new Map<string, AttributeEvaluator>();

    for (const candidate of providers.flatMap(({ instance }) =>
      this.candidates(instance),
    )) {
      const evaluator = this.verify(candidate);
      if (byKey.has(evaluator.metadata.key)) {
        throw new AttributeRegistryError(
          `Two evaluators claim attribute "${evaluator.metadata.key}"`,
        );
      }
      byKey.set(evaluator.metadata.key, evaluator);
    }

    return ATTRIBUTE_KEYS.flatMap((key) => this.measurer(key, byKey.get(key)));
  }

  /** One evaluator's value for a context, keyed by its attribute. */
  private entry(
    evaluator: AttributeEvaluator,
    context: AttributeContext,
  ): [string, AttributeValue] {
    return [evaluator.metadata.key, evaluator.compute(context)];
  }

  /** Every evaluator in key-list order, discovering them the first time only. */
  private evaluators(): readonly AttributeEvaluator[] {
    this.registered ??= this.discover();

    return this.registered;
  }

  /** Whether a candidate's key is in the key list and its declared value type is the one that list promises. */
  private isAttributeEvaluator(
    candidate: CandidateEvaluator,
  ): candidate is AttributeEvaluator {
    const { key, valueType } = candidate.metadata;

    return this.isAttributeKey(key) && valueType === this.valueTypeOf(key);
  }

  /** Whether a string names a registered attribute. */
  private isAttributeKey(key: string): key is AttributeKey {
    return ATTRIBUTE_KEY_SET.has(key);
  }

  /** Whether a discovered provider has an evaluator's shape: a `compute` method and metadata naming a string key. */
  private isCandidateEvaluator(value: unknown): value is CandidateEvaluator {
    return (
      typeof value === "object" &&
      value !== null &&
      "compute" in value &&
      typeof value.compute === "function" &&
      "metadata" in value &&
      typeof value.metadata === "object" &&
      value.metadata !== null &&
      "key" in value.metadata &&
      typeof value.metadata.key === "string"
    );
  }

  /** Whether a discovered provider is shaped like an `AttributeEvaluatorGroup`: an `evaluators` array, its members not yet checked. */
  private isCandidateGroup(
    value: unknown,
  ): value is { readonly evaluators: readonly unknown[] } {
    return (
      typeof value === "object" &&
      value !== null &&
      "evaluators" in value &&
      Array.isArray(value.evaluators)
    );
  }

  /** The evaluator a key needs: none when a tree defines it, else one. */
  private measurer(
    key: AttributeKey,
    evaluator: AttributeEvaluator | undefined,
  ): readonly AttributeEvaluator[] {
    if (this.combined.has(key)) {
      if (evaluator === undefined) return [];
      throw new AttributeRegistryError(
        `Attribute "${key}" has both an evaluator and an expression`,
      );
    }
    if (evaluator === undefined) {
      throw new AttributeRegistryError(
        `No evaluator is registered for attribute "${key}"`,
      );
    }

    return [evaluator];
  }

  /** The value type a key's list promises. */
  private valueTypeOf(key: string): AttributeValueType<AttributeValue> {
    return BOOLEAN_ATTRIBUTE_KEY_SET.has(key) ? "boolean" : "number";
  }

  /** The candidate as an evaluator, or a thrown error saying whether its key is unknown or its value type wrong. */
  private verify(candidate: CandidateEvaluator): AttributeEvaluator {
    if (this.isAttributeEvaluator(candidate)) return candidate;

    const { key, valueType } = candidate.metadata;
    if (!this.isAttributeKey(key)) {
      throw new AttributeRegistryError(
        `An evaluator claims attribute "${key}", which is not in the key list`,
      );
    }

    throw new AttributeRegistryError(
      `Attribute "${key}" declares value type ${String(valueType)}, but its key promises ${this.valueTypeOf(key)}`,
    );
  }

  // 🌎 Public Methods

  /**
   * The catalog the draw run registers: one row per evaluator, in key-list
   * order, then `isReducible`, which is stored beside them.
   */
  public catalog(): readonly CharacteristicRecord[] {
    return [
      ...this.metadata().map(
        ({
          category,
          description,
          documentationUrl,
          formula,
          key,
          name,
          valueType,
        }) => ({
          category,
          description,
          documentationUrl: documentationUrl ?? null,
          formula: formula ?? null,
          isPattern: PATTERN_ATTRIBUTE_KEY_SET.has(key),
          key,
          name,
          valueType,
        }),
      ),
      IS_REDUCIBLE_CATALOG_ENTRY,
    ];
  }

  /** Every attribute of a Code's repeating unit: measured from one shared context, then combined. */
  public compute(code: Code | CodeObject): Attributes {
    const context = this.contextService.create(code);
    const measured = Object.fromEntries(
      this.evaluators().map((evaluator) => this.entry(evaluator, context)),
    );
    const values = Object.assign(
      measured,
      this.expressionsService.evaluate(measured, context),
    );

    this.assertAttributes(values);

    return values;
  }

  /** Whether the Code as filed is wider than its repeating unit: a property of the filing, not a record field. */
  public isReducible(code: Code | CodeObject): boolean {
    const parsed =
      typeof code === "string" ? this.codeService.parse(code) : code;

    return parsed.columns > this.codeService.reduceToUnit(parsed).columns;
  }

  /** Every registered attribute's metadata, in key-list order. */
  public metadata(): readonly AttributeMetadata[] {
    const measured = new Map<string, AttributeMetadata>(
      this.evaluators().map(({ metadata }) => [metadata.key, metadata]),
    );

    return ATTRIBUTE_KEYS.flatMap(
      (key) => this.combined.get(key) ?? measured.get(key) ?? [],
    );
  }

  /**
   * Discovers and checks every evaluator at boot, so a missing, unknown, doubly claimed or mistyped key stops startup before any Code is measured.
   */
  public onApplicationBootstrap(): void {
    this.evaluators();
  }

  /**
   * A record as the bridge stores it: numbers above 0, held booleans as `true`, and `isReducible` when the Code is reducible. Throws on a negative or NaN number.
   */
  public stored(
    attributes: Attributes,
    isReducible: boolean,
  ): StoredAttributes {
    const negative = NUMERIC_ATTRIBUTE_KEYS.find(
      (key) => !(attributes[key] >= 0),
    );

    if (negative !== undefined) {
      throw new AttributeRegistryError(
        `Attribute "${negative}" computed ${attributes[negative]}, but only values above 0 are stored, so a negative or NaN one would read as 0`,
      );
    }

    const numbers: Partial<NumericAttributeRecord> = Object.fromEntries(
      NUMERIC_ATTRIBUTE_KEYS.filter((key) => attributes[key] > 0).map((key) => [
        key,
        attributes[key],
      ]),
    );
    const truths: Partial<Record<BooleanAttributeKey, true>> =
      Object.fromEntries(
        BOOLEAN_ATTRIBUTE_KEYS.filter((key) => attributes[key]).map((key) => [
          key,
          true as const,
        ]),
      );

    return {
      ...numbers,
      ...truths,
      ...(isReducible ? { isReducible: true } : {}),
    };
  }

  /**
   * Tile-crossing component delta of the Code as filed, not its repeating unit: the canonical-rotation scorer compares cuts, so it needs their width.
   */
  public tileCrossingComponentDeltaCount(code: Code | CodeObject): number {
    return this.tileCrossingComponentDeltaCountService.compute(
      this.contextService.createUnreduced(code),
    );
  }
}
