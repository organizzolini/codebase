// 🏷️ Types

import type { StoredCharacteristicValues } from "../characteristic/characteristic.types";
import type { Meander } from "./meander.entities";
import type { PostgresqlUpdatableEntity } from "@codebase/persistence";

/** A meander row's own fields, plus its attributes by key. */
export type MeanderRecord = Omit<
  Meander,
  "number" | keyof PostgresqlUpdatableEntity
> & {
  readonly attributes: StoredCharacteristicValues;
};

/** How wide and how deep one repeat is. */
export interface MeanderShape {
  readonly columns: number;
  readonly rows: number;
}
