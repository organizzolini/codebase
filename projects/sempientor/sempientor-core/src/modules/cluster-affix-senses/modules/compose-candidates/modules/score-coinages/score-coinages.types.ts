// 🔑 Public Types

/** A reading's four components, each from zero to one. */
export interface ScoreComponents {
  readonly familiarity: number;
  readonly judge: number;
  readonly productivity: number;
  readonly typicality: number;
}
