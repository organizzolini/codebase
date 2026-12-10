// 🏷️ Types

import type {
  axisSchema,
  reduceDomainInputSchema,
} from "./reduce-domain.constants";
import type { z } from "zod";

/** An axis's direction and the distance between its poles. */
export interface AxisFrame {
  /** The unit vector pointing from the negative pole to the positive. */
  readonly direction: readonly number[];

  /** The distance between the pole points, in unit length. */
  readonly separation: number;
}

/** An axis as the caller names it. */
export type AxisInput = z.input<typeof axisSchema>;

/** Spread of the domain's senses along one axis. */
export interface AxisSummary {
  /** The largest coordinate. */
  readonly maximum: number;

  /** The average coordinate. */
  readonly mean: number;

  /** The smallest coordinate. */
  readonly minimum: number;

  /** The standard deviation of the coordinates. */
  readonly spread: number;
}

/** An axis after its checks. */
export type CheckedAxis = z.output<typeof axisSchema>;

/** An axis with its direction and its poles' own coordinates. */
export interface PlacedAxis {
  /** The axis as checked. */
  readonly axis: CheckedAxis;

  /** The direction and scale of the axis. */
  readonly frame: AxisFrame;

  /** The poles' own coordinates and distance apart. */
  readonly poles: Pick<
    ReducedAxis,
    "negativeCoordinate" | "poleDistance" | "positiveCoordinate"
  >;
}

/** A named axis and how the domain's senses fall along it. */
export interface ReducedAxis extends AxisSummary {
  /** The name given to the axis. */
  readonly name: string;

  /** The negative pole's operands, with weights filled in. */
  readonly negative: readonly { sense: string; weight: number }[];

  /** The negative pole's own coordinate; -1 by construction. */
  readonly negativeCoordinate: number;

  /** The cosine distance between the poles. */
  readonly poleDistance: number;

  /** The positive pole's operands, with weights filled in. */
  readonly positive: readonly { sense: string; weight: number }[];

  /** The positive pole's own coordinate; +1 by construction. */
  readonly positiveCoordinate: number;
}

/** What a reduction may be told; the size defaults to the most. */
export type ReduceDomainInput = z.input<typeof reduceDomainInputSchema>;

/** One sense of the domain and its place on every axis. */
export interface ReducedPoint {
  /** One coordinate per axis, in axis order. */
  readonly coordinates: readonly number[];

  /** The definition of the sense. */
  readonly gloss: string;

  /** The headword of the sense. */
  readonly lemma: string;

  /** The part of speech of the sense's word. */
  readonly partOfSpeech: string;

  /** The sense's id. */
  readonly senseId: string;
}

/** A domain's senses placed on named axes, nearest the seeds first. */
export interface ReducedSubspace {
  /** The axes, in the order given. */
  readonly axes: readonly ReducedAxis[];

  /** The domain's senses with their coordinates. */
  readonly points: readonly ReducedPoint[];
}
