import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
import type { Aspect, AspectPhase } from "../../../../aspects.types";
import type { Moment } from "moment-timezone";

// 🏷️ Types

/** Each body's neighbors, with the aspects joining them. */
export type Adjacency = Map<Body, Map<Body, Set<Aspect>>>;

/** A pattern as positions joined by aspects, each to an earlier position. */
export interface CompoundShape {
  /** Every aspect the pattern requires, between two positions. */
  edges: readonly ShapeEdge[];
  /** The position of the body the pattern points at, if any. */
  focal?: number;
  /** The pattern's name. */
  name: string;
  /** How many bodies the pattern joins. */
  size: number;
}

/** A shape that formed or dissolved between two snapshots. */
export interface ShapeBoundary<Shape extends CompoundShape> {
  /** The pattern's bodies, in canonical order. */
  bodies: Body[];
  /** The body at the shape's focal position, if it has one. */
  focalBody?: Body;
  /** Whether it formed or dissolved. */
  phase: AspectPhase;
  /** The shape itself, as declared. */
  shape: Shape;
  /** The minute it formed or dissolved. */
  timestamp: Moment;
}

/** An aspect a shape requires from an earlier position to a later one. */
export type ShapeEdge = readonly [from: number, to: number, aspect: Aspect];
