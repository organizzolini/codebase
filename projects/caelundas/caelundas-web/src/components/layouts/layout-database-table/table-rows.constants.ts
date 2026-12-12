import { memo } from "react";

import { EventDatabase } from "./components/event-database/event-database";
import { areEventRowsEqual } from "./components/event-database/event-database.utilities";
import { EventGroupDatabase } from "./components/event-group-database/event-group-database";
import { TableMoreRow } from "./components/table-more-row/table-more-row";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The event row, drawn again only when its data changes.
 */
export const MemoEventRow = memo(EventDatabase, areEventRowsEqual);

/**
 * The group row, drawn again only when its props change.
 */
export const MemoGroupRow = memo(EventGroupDatabase);

/**
 * The row showing more of a list, memoized.
 */
export const MemoMoreRow = memo(TableMoreRow);
