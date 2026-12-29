import type { AttributeIndex } from "../../../../../attributes/attributes.types";
import type { EventsBinder } from "../../../../../filtering/modules/events-binder/events-binder.entities";

// 🏷️ Types

/** What every level of one read compiles with. */
export interface LevelContext {
  binder: EventsBinder;
  index: AttributeIndex;
}
