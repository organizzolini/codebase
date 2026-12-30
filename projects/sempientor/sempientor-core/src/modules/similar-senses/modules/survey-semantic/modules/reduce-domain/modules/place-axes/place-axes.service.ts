import { Inject, Injectable } from "@nestjs/common";

import { MINIMUM_POLE_SEPARATION } from "../../reduce-domain.constants";
import { ProbeExpressionsService } from "../probe-points/modules/probe-expressions/probe-expressions.service";
import {
  ProbeExpressionError,
  ZERO_LENGTH,
} from "../probe-points/probe-points.constants";

import type {
  AxisFrame,
  AxisInput,
  AxisSummary,
} from "../../reduce-domain.types";

/**
 * Places semantic axes between positive and negative pole vectors, projects
 * sense vectors onto each axis, and summarizes axis coordinate distributions.
 */
@Injectable()
export class PlaceAxesService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(ProbeExpressionsService)
    private readonly probeExpressionsService: ProbeExpressionsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** The direction between two unit points, or null when they coincide. */
  axisFrame(
    positive: readonly number[],
    negative: readonly number[],
  ): AxisFrame | null {
    const difference = positive.map(
      (value, index) => value - Number(negative[index]),
    );
    const separation = Math.hypot(...difference);

    if (separation < MINIMUM_POLE_SEPARATION) {
      return null;
    }

    return {
      direction: difference.map((value) => value / separation),
      separation,
    };
  }

  /** A vector's cosine along the axis over half the pole separation: poles at -1 and +1. */
  coordinateOf(
    vector: readonly number[],
    { direction, separation }: AxisFrame,
  ): number {
    const length = Math.hypot(...vector);

    if (length < ZERO_LENGTH) {
      return 0;
    }

    const dot = vector.reduce(
      (sum, value, index) => sum + value * Number(direction[index]),
      0,
    );

    return (2 * dot) / (length * separation);
  }

  /** Reads `name=positive vs negative`, each pole a probe expression. */
  public parseAxis(text: string): AxisInput {
    const equals = text.indexOf("=");
    const tokens = text
      .slice(equals + 1)
      .trim()
      .split(/\s+/);
    const split = tokens.indexOf("vs");

    if (equals < 1 || split === -1) {
      throw new ProbeExpressionError(
        `"${text}" is not name=positive vs negative`,
      );
    }

    return {
      name: text.slice(0, equals),
      negative: this.probeExpressionsService.parseProbeExpression(
        tokens.slice(split + 1),
      ),
      positive: this.probeExpressionsService.parseProbeExpression(
        tokens.slice(0, split),
      ),
    };
  }

  /** The extremes, mean and standard deviation of the values. */
  summarize(values: readonly number[]): AxisSummary {
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
    const variance =
      values.reduce((sum, value) => sum + (value - mean) ** 2, 0) /
      values.length;

    return {
      maximum: Math.max(...values),
      mean,
      minimum: Math.min(...values),
      spread: Math.sqrt(variance),
    };
  }
}
