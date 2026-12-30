import {
  useCallback,
  useEffect,
  useId,
  useRef as useReference,
  useState,
} from "react";

import { useColumnFocus } from "./hooks/use-column-focus/use-column-focus";
import { useOpenPath } from "./hooks/use-open-path/use-open-path";

import type { AttributeRowModel } from "../../attribute-menu.types";
import type {
  ColumnFocus,
  UseMenuNavigationOptions,
  UseMenuNavigationResult,
} from "./use-menu-navigation.types";

// 🧩 Hook

/**
 * Keeps what a menu has open and searched, and where the focus goes next.
 */
export function useMenuNavigation({
  index,
  onClose,
  onOpen,
  opensOn,
  strip,
}: Readonly<UseMenuNavigationOptions>): UseMenuNavigationResult {
  // 🪝 Hooks
  const { focusColumn, leaveOnKey, toOpenPath, toSelector } = useColumnFocus();
  const idPrefix = useId();
  const rootReference = useReference<HTMLDivElement>(null);
  const pending = useReference<ColumnFocus | null>(null);
  const { open, setOpen } = useOpenPath({
    index,
    opensOn,
    toPath: (slug) => toOpenPath(index, strip, slug),
  });
  const [search, setSearched] = useState("");
  const [highlighted, setHighlighted] = useState(-1);
  // The first of two asks wins: a row leaving must not undo a key's move.
  const onLost = useCallback((level: number) => {
    pending.current ??= { ifLost: true, level };
  }, []);

  // 🏗 Setup

  // 💪 Handlers
  const focus = (request: ColumnFocus): void => {
    pending.current = request;
  };
  const setSearch = (next: string): void => {
    setSearched(next);
    setHighlighted(-1);
  };
  const show = (row: AttributeRowModel, byKey: boolean): void => {
    const slug = row.path.at(-1) ?? "";

    if (byKey || search !== "") focus({ level: row.path.length });

    setSearch("");
    // Always a new array, so that the focus asked for is moved.
    setOpen([...row.path]);

    if (row.path.length === 2) onOpen?.(slug);
  };
  const onBack = (level: number): void => {
    focusColumn(rootReference.current, { level });
  };
  const searchKeys: UseMenuNavigationResult["searchKeys"] = (event, ids) => {
    const { key, nativeEvent } = event;

    if (nativeEvent.isComposing) return;

    if (search === "") {
      if (key === "ArrowDown") {
        event.preventDefault();
        focusColumn(rootReference.current, { level: 0 });
      }

      return;
    }

    if (key === "Enter") {
      event.preventDefault();
      // The row knows whether it may be picked, so it is pressed, not read.
      document
        .querySelector<HTMLElement>(toSelector(ids[highlighted]))
        ?.click();
    } else if (key === "ArrowDown" || key === "ArrowUp") {
      event.preventDefault();

      const next = Math.max(
        0,
        Math.min(highlighted + (key === "ArrowDown" ? 1 : -1), ids.length - 1),
      );

      setHighlighted(next);
      const moved = document.querySelector(toSelector(ids[next]));

      // jsdom has no scrolling.
      if (typeof moved?.scrollIntoView === "function") {
        moved.scrollIntoView({ block: "nearest" });
      }
    }
  };

  // ♻️ Lifecycle
  useEffect(() => {
    const root = rootReference.current;
    // Heard here, as the menu itself takes no role to hang keys on.
    const listen = (event: KeyboardEvent): void => {
      leaveOnKey(root, event, onClose);
    };
    root?.addEventListener("keydown", listen);

    return () => root?.removeEventListener("keydown", listen);
  }, [onClose]);
  useEffect(() => {
    const [, attribute] = open;

    if (attribute !== undefined) onOpen?.(attribute);
    // Told once, of what the menu opened on.
  }, []);

  // 🎁 Result
  return {
    actions: { onBack, onLost },
    focus,
    highlighted,
    idPrefix,
    open,
    pending,
    rootReference,
    search,
    searchKeys,
    setSearch,
    show,
  };
}
