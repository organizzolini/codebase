import { cn } from "cn";
import { ChevronRight } from "lucide-react";
import { useId, useRef, useState } from "react";

import { TableCell, TableRow } from "../../../../../../../../ui/table";
import { toPathKey } from "../../../../../../../query-link/query-link.utilities";
import { useResultFormat } from "../../../../../../hooks/use-result-format/use-result-format";

import type {
  QueryResultsDetail,
  QueryResultsSettings,
} from "../../../../../../query-results.types";
import type { CSSProperties, MouseEvent, ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the ResultsRow component.
 */
export interface ResultsRowProperties<TRow> {
  /** The slugs of the headings opened to reach the row. */
  path: readonly string[];
  row: TRow;
  settings: QueryResultsSettings<TRow>;
}

// 🧩 Component

/**
 * Renders one result as a table's row, and what it opens into as a second row.
 */
export function ResultsRow<TRow>(
  properties: Readonly<ResultsRowProperties<TRow>>,
): ReactNode {
  const { path, row, settings } = properties;
  const { columnCount, columns, detail, renderCells, results, rowKey } =
    settings;

  // 🪝 Hooks
  const { toIndent } = useResultFormat();
  const detailId = useId();
  const openKey = toPathKey([...path, rowKey(row)]);
  // The memory outlasts the row, which skeletons replace while a page is read.
  const [isToggled, setIsToggled] = useState(() => results.opened.has(openKey));
  // Whether the last single press toggled, which a double-click's second undoes.
  const hasToggled = useRef(false);

  // 🏗 Setup
  const content = detail?.render(row);
  const canOpen = content !== undefined;
  const isOpen = canOpen && isToggled;
  // The application draws the cells, so the row indents its row header.
  const indent: CSSProperties & Record<"--query-indent", string> = {
    "--query-indent": toIndent(path.length),
  };
  // Under a heading, the first column is the carets'.
  const headingCell = path.length > 0 ? <TableCell /> : null;

  // 💪 Handlers
  const handleToggle = (): void => {
    if (isToggled) results.opened.delete(openKey);
    else results.opened.add(openKey);
    setIsToggled(!isToggled);
  };
  const handlePress = (event: MouseEvent<HTMLElement>): void => {
    // A double-click selects a word, and a triple-click its line.
    if (event.detail > 2 || !isOwnPress(event)) return;

    const toggles =
      event.detail === 2 ? hasToggled.current : canOpen && !isSelecting(event);

    hasToggled.current = toggles;
    if (toggles) handleToggle();
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <>
      <TableRow
        className={cn(
          "[&>th]:ps-(--query-indent)",
          canOpen && "cursor-pointer",
          isOpen && "border-b-0",
        )}
        onClick={handlePress}
        style={indent}
      >
        {headingCell}
        {renderCells(row, isOpen, columns)}
        {detail === undefined ? null : (
          <EndCell
            canOpen={canOpen}
            detail={detail}
            detailId={detailId}
            isOpen={isOpen}
            onToggle={handleToggle}
            row={row}
          />
        )}
      </TableRow>
      {isOpen ? (
        // Always shaded as the open row is, whatever is expanded inside it.
        <TableRow
          className="bg-muted/50"
          id={detailId}
          style={indent}
        >
          {headingCell}
          <TableCell
            className="ps-(--query-indent) whitespace-normal"
            colSpan={columnCount}
          >
            {content}
          </TableCell>
        </TableRow>
      ) : null}
    </>
  );
}

// 🔏 Private Functions

/** The row's last cell: what the application ends it with, then the caret. */
function EndCell<TRow>({
  canOpen,
  detail,
  detailId,
  isOpen,
  onToggle,
  row,
}: Readonly<{
  canOpen: boolean;
  detail: QueryResultsDetail<TRow>;
  detailId: string;
  isOpen: boolean;
  onToggle: () => void;
  row: TRow;
}>): ReactNode {
  return (
    <TableCell>
      <div className="flex items-center justify-end gap-2">
        {detail.renderEnd?.(row)}
        {canOpen ? (
          <button
            aria-controls={isOpen ? detailId : undefined}
            aria-expanded={isOpen}
            aria-label={`Details of ${detail.nameOf(row)}`}
            className="flex size-6 cursor-pointer items-center justify-center rounded-md"
            onClick={onToggle}
            type="button"
          >
            <ChevronRight
              aria-hidden="true"
              className={`size-4 transition-transform ${isOpen ? "rotate-90" : ""}`}
            />
          </button>
        ) : (
          // The caret's space, so that every row's end lines up.
          <span className="size-6" />
        )}
      </div>
    </TableCell>
  );
}

/** Whether a press is the row's: not a link's or a button's. */
function isOwnPress({
  currentTarget,
  target,
}: MouseEvent<HTMLElement>): boolean {
  return (
    target instanceof Element &&
    // React also sends the row the presses in a popover one of its cells opened.
    currentTarget.contains(target) &&
    target.closest("a, button") === null
  );
}

/** Whether any of the row's text is selected, as after a drag. */
function isSelecting({ currentTarget }: MouseEvent<HTMLElement>): boolean {
  const selection = globalThis.getSelection();

  return (
    selection?.isCollapsed === false &&
    selection.getRangeAt(0).intersectsNode(currentTarget)
  );
}
