import { Inject, Injectable } from "@nestjs/common";

import {
  ATTRIBUTE_OPERATORS,
  CyclicAttributeError,
  UnknownAttributeReferenceError,
} from "./attribute-expressions.constants";
import { CombinedAttributesService } from "./modules/combined-attributes/combined-attributes.service";

import type { AttributeMetadata, AttributeValue } from "../../attributes.types";
import type {
  AttributeReference,
  EvaluationScope,
  ExpressionTree,
} from "./attribute-expressions.types";

/**
 * Evaluates the expression trees of the combined attributes from the other attributes' values.
 */
@Injectable()
export class AttributeExpressionsService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(CombinedAttributesService)
    private readonly combinedService: CombinedAttributesService,
  ) {}

  // 🔐 Private Fields

  /** The combined attributes by key, indexed once. */
  private indexed: EvaluationScope["definitions"] | undefined;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The combined attributes by key. */
  private definitions(): EvaluationScope["definitions"] {
    this.indexed ??= new Map(
      this.combinedService
        .definitions()
        .map((definition) => [definition.metadata.key, definition]),
    );

    return this.indexed;
  }

  /** The number a tree comes to. */
  private evaluateNode(node: ExpressionTree, scope: EvaluationScope): number {
    if (node.kind === "number") return node.value;
    if (node.kind === "attribute") return this.read(node.attribute, scope);

    return ATTRIBUTE_OPERATORS[node.operator](
      node.children.map((child) => this.evaluateNode(child, scope)),
    );
  }

  /** An attribute's number: given, or worked out from its tree once. */
  private read(reference: AttributeReference, scope: EvaluationScope): number {
    const known = scope.known.get(reference);
    if (known !== undefined) return known;

    const definition = scope.definitions.get(reference);
    const given = scope.values[reference];
    if (definition === undefined && given === undefined) {
      throw new UnknownAttributeReferenceError(reference);
    }
    if (scope.reading.has(reference)) {
      throw new CyclicAttributeError(reference);
    }
    scope.reading.add(reference);
    const value =
      definition === undefined
        ? Number(given)
        : this.evaluateNode(definition.expression, scope);
    scope.known.set(reference, value);

    return value;
  }

  // 🌎 Public Methods

  /** Each combined attribute's value, given the measured ones and `rows`. */
  public evaluate(
    values: Readonly<Partial<Record<string, AttributeValue>>>,
  ): Readonly<Record<string, AttributeValue>> {
    const scope: EvaluationScope = {
      definitions: this.definitions(),
      known: new Map(),
      reading: new Set(),
      values,
    };

    return Object.fromEntries(
      Array.from(scope.definitions.values(), ({ metadata }) => {
        const value = this.read(metadata.key, scope);

        return [
          metadata.key,
          metadata.valueType === "boolean" ? value !== 0 : value,
        ];
      }),
    );
  }

  /** The tree that defines a key; none for a measured one. */
  public expression(key: string): ExpressionTree | undefined {
    return this.definitions().get(key)?.expression;
  }

  /** Each combined attribute's catalog entry. */
  public metadata(): readonly AttributeMetadata[] {
    return this.combinedService.definitions().map(({ metadata }) => metadata);
  }
}
