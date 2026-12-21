// 🏷️ Types

import type { Characteristic } from "./characteristic.entities";

/** A catalog row, minus the columns the database owns. */
export type CharacteristicRecord = Omit<Characteristic, "id" | "meanderCount">;

/** A stored value: a number above 0, or `true`. */
export type StoredCharacteristicValues = Readonly<
  Record<string, number | true>
>;
