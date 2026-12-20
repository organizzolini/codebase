// 🏷️ Types

import type { StoredCharacteristicValues } from "../characteristic/characteristic.types";
import type { Meander } from "../meander/meander.entities";

/** A meander row with the booleans it holds. */
export type MeanderHolding = Meander & {
  readonly characteristics: StoredCharacteristicValues;
};

/** How many rows one pattern characteristic holds for at one shape. */
export interface MeanderPatternShapeCount {
  readonly columns: number;
  readonly count: number;
  readonly key: string;
  readonly rows: number;
}
