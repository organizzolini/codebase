import { SHARED_SEPARATOR } from "../../../../../../../components/querying/query-bar/components/group-strip/group-strip.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** The path tail a shared tag's row value adds to its id. */
export const SHARED_TAIL = new RegExp(`${SHARED_SEPARATOR}.*`);
