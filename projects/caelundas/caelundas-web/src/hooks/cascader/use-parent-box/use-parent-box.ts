import { useMemo } from "react";

import {
  BOX_CLASS_NAME,
  BOX_DISABLED_CLASS_NAME,
  BOX_FILLS,
} from "../../../components/calendar-query/query-cascader/components/parent-box/parent-box.constants";

import type { UseParentBoxResult } from "./use-parent-box.types";
import type { KeyboardEvent } from "react";

// 🧩 Hook

/**
 * Styles and labels a branch's parent box and keeps its keys.
 */
export function useParentBox(): UseParentBoxResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * What the box says: it picks its parent.
     */
    const toBoxLabel = (name: string): string => {
      return `Pick ${name}`;
    };
    /**
     * The attributes of a box that cannot be pressed: disabled.
     */
    const toBoxDisabled = (
      disabled: boolean,
    ): {
      "aria-disabled": true | undefined;
      tabIndex: number;
    } => {
      return {
        "aria-disabled": disabled ? true : undefined,
        tabIndex: disabled ? -1 : 0,
      };
    };
    /**
     * The box's classes: its shape, its fill: solid when ticked.
     */
    const toBoxClassName = (
      state: "checked" | "empty",
      context: Readonly<{ disabled: boolean; radio: boolean }>,
    ): string => {
      return [
        BOX_CLASS_NAME,
        context.radio ? "rounded-full" : "rounded-[4px]",
        BOX_FILLS[state],
        context.disabled ? BOX_DISABLED_CLASS_NAME : "cursor-pointer",
      ].join(" ");
    };
    /**
     * Keeps Enter and Space on the box.
     */
    const keepKey = (event: KeyboardEvent): void => {
      if (event.key === "Enter" || event.key === " ") {
        event.stopPropagation();
      }
    };

    return { keepKey, toBoxClassName, toBoxDisabled, toBoxLabel };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
