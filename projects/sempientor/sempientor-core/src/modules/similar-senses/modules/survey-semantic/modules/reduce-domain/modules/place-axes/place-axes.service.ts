import { Injectable } from "@nestjs/common";

import { MINIMUM_POLE_SEPARATION } from "../../reduce-domain.constants";
import { ZERO_LENGTH } from "../probe-points/probe-points.constants";

import type { AxisFrame, AxisSummary } from "../../reduce-domain.types";

/**
 * Places semantic axes between positive and negative pole vectors, projects
 * sense vectors onto each axis, and summarizes axis coordinate distributions.
 */
@Injectable()
export class PlaceAxesService {
  // 🏗 Dependency Injection

  constructor() {}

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
