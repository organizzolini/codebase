// 🏷️ Types

import type { MeasureReactArguments } from "../../graph.types";
import type { ReactNodeSummary } from "./modules/react-tree/react-tree.types";
import type { CallableId } from "@callidescope/interface";

/** One measured root, and the limits its trees are held to. */
export interface MeasuredReactRoot extends Pick<
  MeasureReactArguments,
  "limits" | "projectName"
> {
  readonly rootId: CallableId;
  readonly summary: ReactNodeSummary;
}
