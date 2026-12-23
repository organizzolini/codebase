import { PATH_SEPARATOR } from "../../../../../../../query-bar/components/group-strip/group-strip.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** The path tail a tag's row value adds to its id. */
export const PATH_TAIL = new RegExp(`${PATH_SEPARATOR}.*`);
