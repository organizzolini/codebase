import type { AskedParent } from "./use-open-group-reads.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Nothing asked yet: a query starts over with this. */
export const NONE_ASKED: ReadonlyMap<string, AskedParent> = new Map();

/** Names the reads of the open groups, among the client's queries. */
export const OPEN_GROUP_KEY = "openGroup";
