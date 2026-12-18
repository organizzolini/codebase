// 🏷️ Types

import type { MeanderFilterGroupInput } from "../meander-filter/meander-filter.entities";
import type { MeanderSortInput } from "../meander-sort/meander-sort.entities";
import type { cursorSchema } from "./meander-query.constants";
import type { GraphQLData } from "@codebase/interface";
import type { z } from "zod";

/** What a cursor carries, as read back. */
export type Cursor = z.infer<typeof cursorSchema>;

/** What a `meanders` query asks for. */
export interface MeandersArguments {
  readonly after?: null | string | undefined;
  readonly filter?: GraphQLData<MeanderFilterGroupInput> | null | undefined;
  readonly first?: number | undefined;
  readonly offset?: number | undefined;
  readonly sort?: null | readonly GraphQLData<MeanderSortInput>[] | undefined;
}
