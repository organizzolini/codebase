import { Input } from "@codebase/presentation";

import { useScrollExpandedToTop } from "../../../hooks/tags/use-tags/hooks/use-scroll-expanded-to-top/use-scroll-expanded-to-top";
import { useTags } from "../../../hooks/tags/use-tags/use-tags";

import { TagRow } from "./tag-row";

import type { FilterEditorProps } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Value editor props; the value is a list of tag ids.
 */
export interface FilterTagEditorProperties extends FilterEditorProps {
  /**
   * Picking a tag picks everything beneath it, and partial tags show as partly picked; on when absent.
   */
  cascade?: boolean | undefined;
  className?: string;
}

// 🧩 Component

/**
 * Renders a tag field's value editor: a searchable checkbox tree, where ticking a tag takes all beneath it; Escape closes it.
 */
export function FilterTagEditor(
  properties: Readonly<FilterTagEditorProperties>,
): ReactNode {
  const { autoFocusProps, className, field, options } = properties;

  // 🪝 Hooks
  const {
    handleOpen,
    handleOptionKeyDown,
    handleRelation,
    handleSearchKeyDown,
    handleToggle,
    rows,
  } = useTags(properties);
  const { reference } = useScrollExpandedToTop();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      ref={reference}
      className={className}
      data-testid="filter-tag-editor"
    >
      <div className="flex w-72 max-w-[90vw] flex-col gap-1 p-1">
        <Input
          {...autoFocusProps}
          aria-label={`Search ${field.label}`}
          onChange={(event) => {
            options.setQuery(event.target.value);
          }}
          onKeyDown={handleSearchKeyDown}
          placeholder="Search..."
          value={options.query}
        />
        <div
          aria-label={field.label}
          aria-multiselectable="true"
          className="max-h-72 overflow-y-auto"
          data-scroll-list=""
          role="listbox"
        >
          {rows.map((row, index) => (
            <TagRow
              key={`${row.item.value}:${String(index)}`}
              onKeyDown={handleOptionKeyDown}
              onOpenChange={handleOpen}
              onRelation={handleRelation}
              onToggle={handleToggle}
              row={row}
            />
          ))}
          {rows.length === 0 ? (
            <p className="text-muted-foreground px-2 py-3 text-center text-sm">
              No matches
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
