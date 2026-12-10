import type { surveySemanticInputSchema } from "./survey-semantic.constants";
import type { z } from "zod";

// 🏷️ Types

/** An axis cut into bins. */
export interface BinnedAxis {
  /** How many bins the axis has; one when its range has no width. */
  readonly bins: number;

  /** The largest coordinate on the axis. */
  readonly maximum: number;

  /** The smallest coordinate on the axis. */
  readonly minimum: number;

  /** The name of the axis. */
  readonly name: string;
}

/** An empty cell's place on one axis. */
export interface CellBound {
  /** The name of the axis. */
  readonly axis: string;

  /** One-based bin of the cell on the axis. */
  readonly bin: number;

  /** How many bins the axis has. */
  readonly bins: number;

  /** The bin's lower edge, in pole units. */
  readonly from: number;

  /** The bin's upper edge, in pole units. */
  readonly to: number;
}

/** A sense of the domain near an empty cell. */
export interface CellNeighbor {
  /** Distance from the cell's centre, in pole units. */
  readonly distance: number;

  /** The headword of the sense. */
  readonly lemma: string;

  /** The part of speech of the sense's word. */
  readonly partOfSpeech: string;

  /** The sense's id. */
  readonly senseId: string;
}

/** What ranking the empty cells found. */
export interface CellRanking {
  /** The axes with their bins. */
  readonly axes: readonly BinnedAxis[];

  /** Cells the grid holds. */
  readonly cells: number;

  /** Cells no domain sense falls in. */
  readonly empty: number;

  /** Cells some domain sense falls in. */
  readonly occupied: number;

  /** The empty cells to record, best first. */
  readonly ranked: readonly RankedCell[];
}

/** What a stored cell holds beside its rank. */
export interface CellRecord {
  /** The cell's bounds, one per axis. */
  readonly bounds: readonly CellBound[];

  /** The grid the cell sits in. */
  readonly grid: { readonly cells: number; readonly occupied: number };

  /** The domain senses nearest the cell's centre. */
  readonly neighbors: readonly CellNeighbor[];
}

/** An empty cell with its label and the cells around it. */
export interface RankedCell {
  /** The cell as stored. */
  readonly cell: CellRecord;

  /** The cell's label, unique within the survey. */
  readonly form: string;

  /** Occupied cells that touch this one, corners included. */
  readonly occupiedNeighbors: number;

  /** One-based place among the recorded cells. */
  readonly rank: number;
}

/** What a semantic survey may be told. */
export type SurveySemanticInput = z.input<typeof surveySemanticInputSchema>;

/** What one semantic survey run did. */
export interface SurveySemanticSummary {
  /** The axes with their bins and ranges. */
  readonly axes: readonly BinnedAxis[];

  /** Empty cells the run added to the survey. */
  readonly candidatesCreated: number;

  /** Empty cells the survey already held, left as they were. */
  readonly candidatesExisting: number;

  /** Candidates the survey holds after the run. */
  readonly candidatesRecorded: number;

  /** The empty cells the run recorded or found recorded, best first. */
  readonly cells: readonly RankedCell[];

  /** Cells no domain sense falls in, before the cap. */
  readonly cellsEmpty: number;

  /** Cells some domain sense falls in. */
  readonly cellsOccupied: number;

  /** Cells the grid holds. */
  readonly cellsTotal: number;

  /** Senses in the domain. */
  readonly domainSize: number;

  /** The survey the candidates belong to. */
  readonly surveyId: string;

  /** Whether the cap left empty cells out. */
  readonly truncated: boolean;
}
