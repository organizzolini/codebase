import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  ChevronsDownUp,
  ChevronsUpDown,
  Crosshair,
  FoldHorizontal,
  Trash2,
} from "lucide-react";

import type {
  QueryFacetEllipsisCapabilities,
  QueryFacetEllipsisOptionModel,
  UseQueryFacetEllipsisResult,
} from "./use-query-facet-ellipsis.types";

// 🧩 Hook

/**
 * Lists a facet ellipsis's options from its capabilities: some only with a handler, the rest disabled without one.
 */
export function useQueryFacetEllipsis(
  capabilities: Readonly<QueryFacetEllipsisCapabilities>,
): UseQueryFacetEllipsisResult {
  const {
    onCollapseAll,
    onExpandAll,
    onFold,
    onMoveLeft,
    onMoveRight,
    onOnly,
    onRemove,
    onReverse,
    reverseTo,
  } = capabilities;

  // 🪝 Hooks

  // 🏗 Setup
  const reverse = {
    ASC: { Icon: ArrowUp, label: "Ascending" },
    DESC: { Icon: ArrowDown, label: "Descending" },
    none: { Icon: ArrowUpDown, label: "Reverse" },
  }[reverseTo ?? "none"];
  const shown: QueryFacetEllipsisOptionModel[] = [
    toOption(
      { Icon: ChevronsDownUp, key: "collapse-all", label: "Collapse all" },
      onCollapseAll,
    ),
    toOption(
      { Icon: ChevronsUpDown, key: "expand-all", label: "Expand all" },
      onExpandAll,
    ),
    toOption(
      { Icon: reverse.Icon, key: "reverse", label: reverse.label },
      onReverse,
    ),
  ].filter(
    (option) =>
      option.onSelect !== undefined ||
      !["collapse-all", "expand-all", "reverse"].includes(option.key),
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    options: [
      ...shown,
      toOption(
        { Icon: ArrowLeft, key: "move-left", label: "Move left" },
        onMoveLeft,
      ),
      toOption(
        { Icon: ArrowRight, key: "move-right", label: "Move right" },
        onMoveRight,
      ),
      toOption({ Icon: Crosshair, key: "only", label: "Only" }, onOnly),
      toOption({ Icon: FoldHorizontal, key: "fold", label: "Fold" }, onFold),
      toOption({ Icon: Trash2, key: "remove", label: "Remove" }, onRemove),
    ],
  };
}

// 🔏 Private Functions

/**
 * An option that is disabled without its handler.
 */
function toOption(
  face: Pick<QueryFacetEllipsisOptionModel, "Icon" | "key" | "label">,
  onSelect: (() => void) | undefined,
): QueryFacetEllipsisOptionModel {
  return { ...face, disabled: onSelect === undefined, onSelect };
}
