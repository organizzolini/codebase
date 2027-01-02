import { useEffect, useRef as useReference } from "react";

import { LOAD_FAILED_WORDS } from "../../../../query-bar.constants";
import { useAttributeRows } from "../attribute-row/hooks/use-attribute-rows/use-attribute-rows";
import { AttributeTree } from "../attribute-tree/attribute-tree";
import { useAttributePaths } from "../attribute-tree/hooks/use-attribute-paths/use-attribute-paths";

import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type {
  Attribute,
  AttributeRowActions,
  AttributeRowModel,
  AttributeView,
  RenderValuePanel,
} from "../../attribute-menu.types";
import type { ReactNode } from "react";

// 🔖 Type

/** What is open, and what its rows do. */
export interface AttributeColumnsProperties {
  actions: AttributeRowActions;
  className?: string | undefined;
  /** Starts the first column's row ids, and is its own. */
  id: string;
  /** What the first column is named. */
  label: string;
  onChange: (query: QueryState) => void;
  onOpen?: ((slug: string) => void) | undefined;
  /** The open root, then the open attribute. */
  open: readonly string[];
  renderRowEnd?:
    | ((attribute: Attribute, tabIndex: number) => ReactNode)
    | undefined;
  /** Draws the open typed attribute's inputs. */
  renderValuePanel: RenderValuePanel;
  toIcon?: ((attribute: Attribute) => ReactNode) | undefined;
  view: AttributeView;
}

// 🧩 Component

/**
 * Renders the roots, then what each open row holds, scrolling sideways inside itself so the page never does.
 */
export function AttributeColumns(
  properties: Readonly<AttributeColumnsProperties>,
): ReactNode {
  const { actions, className = "relative flex min-w-0 overflow-x-auto" } =
    properties;
  const { id, label, onChange, onOpen, open, view } = properties;
  const { either, failed, index, limits, loading, query, strip } = view;

  // 🪝 Hooks
  const { listPaths } = useAttributePaths();
  const { toRows } = useAttributeRows();
  const scroller = useReference<HTMLDivElement>(null);
  /** What was open when last drawn. */
  const shown = useReference(open);

  // 🏗 Setup
  const columns: { rows: AttributeRowModel[]; slug: string }[] = [];

  for (let level = 0; level <= Math.min(open.length, 2); level++) {
    const nodes = listPaths(view, open.slice(0, level));

    columns.push({
      rows: toRows(view, nodes, open),
      slug: open[level - 1] ?? "",
    });
  }

  // 💪 Handlers

  // ♻️ Lifecycle
  // The column just opened is the last, which a narrow menu has to reach; a
  // menu starts from its first.
  useEffect(() => {
    const element = scroller.current;
    const isOpened = shown.current !== open;

    shown.current = open;

    if (isOpened && element !== null) element.scrollLeft = element.scrollWidth;
  }, [open, scroller, shown]);

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      ref={scroller}
      className={className}
      data-testid="attribute-columns"
    >
      {columns.map(({ rows, slug }, level) => {
        const parent = index.attributes.get(slug);
        // Only Filter types values, and waits for them to be read.
        const isValued = level === 2 && strip === "filter";
        const isTyped = isValued && index.inputs.has(slug);
        const isFailed = isValued && failed.has(slug);
        let status: string | undefined;

        if (level === 2 && rows.length === 0) status = "No values";

        if (isValued && loading.has(slug)) status = "Loading…";

        if (isFailed) status = LOAD_FAILED_WORDS;

        return (
          <div
            key={slug}
            className="relative max-h-[min(24rem,60vh)] w-64 max-w-[85vw] shrink-0 overflow-y-auto border-s first:border-s-0"
            data-level={level}
            data-typed={isTyped || undefined}
          >
            {isTyped && parent ? (
              properties.renderValuePanel({
                attribute: parent,
                either,
                index,
                limits,
                onChange,
                query,
                toIcon: properties.toIcon,
              })
            ) : (
              <AttributeTree
                actions={actions}
                id={level === 0 ? id : undefined}
                label={parent?.name ?? label}
                level={level}
                renderRowEnd={properties.renderRowEnd}
                rows={status === undefined ? rows : []}
                status={
                  status === undefined
                    ? undefined
                    : {
                        onRetry: isFailed ? () => onOpen?.(slug) : undefined,
                        text: status,
                      }
                }
                toIcon={properties.toIcon}
                view={view}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
