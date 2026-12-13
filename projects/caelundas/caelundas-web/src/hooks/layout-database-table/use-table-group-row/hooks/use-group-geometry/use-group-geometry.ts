import { useCallback } from "react";

import {
  GROUP_ROW_HEIGHT_REM,
  INDENT_REM,
} from "../../../../../components/layouts/layout-database-table/layout-database-table.constants";

import type { UseGroupGeometryResult } from "./use-group-geometry.types";

// 🧩 Hook

/**
 * Measures a group row: the header's height, how far a group indents, and where its header sticks.
 */
export function useGroupGeometry(): UseGroupGeometryResult {
  // 🪝 Hooks

  // 🏗 Setup
  // The height every group header has, as a CSS length, so the offsets of the nested ones are exact.
  const getGroupHeight = useCallback(
    (): string => `${String(GROUP_ROW_HEIGHT_REM)}rem`,
    [],
  );

  // How far in from the left a group's button sits, as a CSS length.
  const getGroupIndent = useCallback(
    (depth: number): string => `${String(depth * INDENT_REM)}rem`,
    [],
  );

  // Where a group's header sticks, as a CSS length: below the headers it is nested in.
  const getGroupTop = useCallback(
    (depth: number): string => `${String(depth * GROUP_ROW_HEIGHT_REM)}rem`,
    [],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getGroupHeight, getGroupIndent, getGroupTop };
}
