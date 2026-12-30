import { fireEvent, render, screen, within } from "@testing-library/react";
import { createPortal } from "react-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  COLUMNS,
  renderCells,
  serveReads,
  toSettings,
} from "../../../../../../query-results.fixtures";

import { ResultsRow } from "./results-row";

import type { Item } from "../../../../../../query-results.fixtures";
import type {
  QueryResultsDetail,
  QueryResultsSettings,
} from "../../../../../../query-results.types";
import type { ReactElement } from "react";

const ITEM: Item = { id: "item-1", weight: 4 };

const DETAIL: QueryResultsDetail<Item> = {
  nameOf: (item) => item.id,
  render: (item) => <p>About {item.id}</p>,
};

/** What a row that does not open shows. */
const renderNothing = vi.fn<QueryResultsDetail<Item>["render"]>();

/** The caret of the one row drawn. */
function getCaret(): HTMLElement {
  return screen.getByRole("button", { name: "Details of item-1" });
}

/** Whether the row's detail is drawn. */
function isOpen(): boolean {
  return screen.queryByText("About item-1") !== null;
}

/** The one row drawn in a table's body, which opens unless overridden. */
function ItemRow({
  path = [],
  ...overrides
}: Readonly<
  Partial<QueryResultsSettings<Item>> & { path?: string[] }
>): ReactElement {
  return (
    <table>
      <tbody>
        <ResultsRow
          path={path}
          row={ITEM}
          settings={toSettings(serveReads(), {
            detail: DETAIL,
            layout: "table",
            ...overrides,
          })}
        />
      </tbody>
    </table>
  );
}

describe(ResultsRow, () => {
  afterEach(() => {
    globalThis.getSelection()?.removeAllRanges();
  });

  it("draws the application's cells alone without a detail", () => {
    render(<ItemRow detail={undefined} />);

    const row = screen.getByRole("row");
    fireEvent.click(within(row).getByRole("cell"));

    expect(row.children).toHaveLength(2);
    expect(row.className).not.toContain("cursor-pointer");
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getAllByRole("row")).toHaveLength(1);
  });

  it("opens and closes by its caret, which names the row and its detail", () => {
    render(<ItemRow />);

    expect(getCaret().getAttribute("aria-expanded")).toBe("false");
    expect(getCaret().getAttribute("aria-controls")).toBeNull();
    expect(isOpen()).toBe(false);

    fireEvent.click(getCaret());

    expect(getCaret().getAttribute("aria-expanded")).toBe("true");
    expect(getCaret().getAttribute("aria-controls")).toBe(
      screen.getByText("About item-1").closest("tr")?.id,
    );

    fireEvent.click(getCaret());

    expect(getCaret().getAttribute("aria-expanded")).toBe("false");
    expect(isOpen()).toBe(false);
  });

  it("tells the application's cells whether the row is open", () => {
    const drawCells = vi.fn<QueryResultsSettings<Item>["renderCells"]>(
      (...given) => renderCells(...given),
    );
    render(<ItemRow renderCells={drawCells} />);

    expect(drawCells).toHaveBeenLastCalledWith(ITEM, false, COLUMNS);

    fireEvent.click(getCaret());

    expect(drawCells).toHaveBeenLastCalledWith(ITEM, true, COLUMNS);
  });

  it("opens and closes by a press on a cell, but not on its detail", () => {
    render(<ItemRow />);
    const cell = screen.getByRole("rowheader");

    fireEvent.click(cell);
    fireEvent.click(screen.getByText("About item-1"));

    expect(isOpen()).toBe(true);

    fireEvent.click(cell);

    expect(isOpen()).toBe(false);
  });

  it("leaves a press on another link or button, or outside the row, alone", () => {
    const onPress = vi.fn<() => void>();
    render(
      <ItemRow
        detail={{
          ...DETAIL,
          renderEnd: () => (
            <>
              <button
                onClick={onPress}
                type="button"
              >
                <span>Save</span>
              </button>
              <a href="#item">Link</a>
              {createPortal(<p>Popover</p>, document.body)}
            </>
          ),
        }}
      />,
    );

    for (const text of ["Save", "Link", "Popover"]) {
      fireEvent.click(screen.getByText(text));
    }

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(isOpen()).toBe(false);
  });

  it("ignores a press while its text is selected, but not its caret's", () => {
    render(<ItemRow />);
    const cell = screen.getByRole("rowheader");
    globalThis.getSelection()?.selectAllChildren(cell);

    fireEvent.click(cell);

    expect(isOpen()).toBe(false);

    fireEvent.click(getCaret());

    expect(isOpen()).toBe(true);
  });

  it("ends a double-click as it was, though it selects a word", () => {
    render(<ItemRow />);
    const cell = screen.getByRole("rowheader");

    for (const wasOpen of [false, true]) {
      if (wasOpen) fireEvent.click(getCaret());
      globalThis.getSelection()?.removeAllRanges();
      fireEvent.click(cell, { detail: 1 });

      expect(isOpen()).toBe(!wasOpen);

      globalThis.getSelection()?.selectAllChildren(cell);
      fireEvent.click(cell, { detail: 2 });

      expect(isOpen()).toBe(wasOpen);
    }
  });

  it("ends a double-click on selected text as it was", () => {
    render(<ItemRow />);
    const cell = screen.getByRole("rowheader");
    globalThis.getSelection()?.selectAllChildren(cell);

    fireEvent.click(cell, { detail: 1 });
    fireEvent.click(cell, { detail: 2 });

    expect(isOpen()).toBe(false);
  });

  it("ignores a triple-click's third press, whether or not it selects", () => {
    render(<ItemRow />);
    const cell = screen.getByRole("rowheader");

    for (const detail of [1, 2, 3]) fireEvent.click(cell, { detail });

    expect(isOpen()).toBe(false);

    globalThis.getSelection()?.selectAllChildren(cell);
    fireEvent.click(cell, { detail: 3 });

    expect(isOpen()).toBe(false);
  });

  it("takes a press while text elsewhere is selected", () => {
    render(
      <>
        <p>Elsewhere</p>
        <ItemRow />
      </>,
    );
    globalThis.getSelection()?.selectAllChildren(screen.getByText("Elsewhere"));

    fireEvent.click(screen.getByRole("rowheader"));

    expect(isOpen()).toBe(true);
  });

  it("keeps the end cell of a row with nothing to open, without a caret", () => {
    render(
      <ItemRow
        detail={{
          ...DETAIL,
          render: renderNothing,
          renderEnd: (item) => `End of ${item.id}`,
        }}
      />,
    );
    const row = screen.getByRole("row");

    fireEvent.click(screen.getByRole("rowheader"));

    expect(row.children).toHaveLength(3);
    expect(row.lastElementChild?.textContent).toBe("End of item-1");
    // As wide as the caret, so that ends line up in every row.
    expect(row.lastElementChild?.querySelector("span")?.className).toBe(
      "size-6",
    );
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getAllByRole("row")).toHaveLength(1);
  });

  it("loses its detail and caret once there is nothing to show", () => {
    const drawCells = vi.fn<QueryResultsSettings<Item>["renderCells"]>(
      (...given) => renderCells(...given),
    );
    const { rerender } = render(<ItemRow renderCells={drawCells} />);
    fireEvent.click(getCaret());

    rerender(
      <ItemRow
        detail={{ ...DETAIL, render: renderNothing }}
        renderCells={drawCells}
      />,
    );

    expect(isOpen()).toBe(false);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getAllByRole("row")).toHaveLength(1);
    expect(drawCells).toHaveBeenLastCalledWith(ITEM, false, COLUMNS);
  });

  it("spans its detail across the columns, shaded with the row and unlined", () => {
    render(<ItemRow />);
    fireEvent.click(getCaret());

    const [row, detail] = screen.getAllByRole("row");
    const cell = detail?.querySelector("td");

    expect(detail?.children).toHaveLength(1);
    expect(cell?.colSpan).toBe(3);
    expect(cell?.className).toContain("whitespace-normal");
    expect(row?.className.split(" ")).toContain("border-b-0");
    expect(row?.className.split(" ")).not.toContain("border-b");
    expect(detail?.className.split(" ")).toContain("bg-muted/50");
  });

  it("starts its detail with an empty cell under a heading, both indented", () => {
    render(<ItemRow path={["color/red"]} />);
    fireEvent.click(getCaret());

    const [row, detail] = screen.getAllByRole("row");

    expect(row?.children).toHaveLength(4);
    expect(detail?.children).toHaveLength(2);
    expect(detail?.firstElementChild?.textContent).toBe("");
    expect(detail?.querySelectorAll("td")[1]?.colSpan).toBe(3);
    expect(
      [row, detail].map((drawn) =>
        drawn?.style.getPropertyValue("--query-indent"),
      ),
    ).toStrictEqual(["2rem", "2rem"]);
  });
});
