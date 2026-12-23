import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";

// Building a rule takes a dozen renders of the vendored builder and a reload
// of the calendar, which a slow continuous integration runner needs time for.

/**
 * The time a test that drives the filter builder may take.
 */
export const BUILDER_TEST = { timeout: 30_000 };

/**
 * Time a step may wait for a builder's renders or several pages.
 */
export const BUILDER_WAIT = { timeout: 10_000 };

/**
 * Time the month may take to open every group.
 */
const MONTH_WAIT = { timeout: 25_000 };

/**
 * Waits for the month's cell of a day to show its events as group pills, and returns the cell.
 */
export async function findDayCell(day: string): Promise<HTMLElement> {
  return waitFor(() => {
    const cell = document.querySelector<HTMLElement>(`[data-day="${day}"]`);
    const pill = document.querySelector(
      `[data-day="${day}"] :is([data-testid=calendar-group-pill], [data-testid=calendar-event-pill])`,
    );

    if (cell === null || pill === null) {
      throw new Error(`No group in the cell of ${day}`);
    }

    return cell;
  });
}

/**
 * Finds a top-level row of the Display menu, such as a switch, opening the menu as needed.
 */
export async function findDisplayRow(label: string): Promise<HTMLElement> {
  await openDisplayMenu();

  return waitFor(() => {
    const row = screen
      .getAllByRole("treeitem")
      .find(
        (item) =>
          item.getAttribute("aria-level") === "1" && getRowName(item) === label,
      );

    if (row === undefined) {
      throw new Error(`No row named ${label}`);
    }

    return row;
  }, BUILDER_WAIT);
}

/**
 * Finds a symbols button of the Display menu, such as Emojis, opening the menu as needed.
 */
export async function findDisplaySymbol(name: string): Promise<HTMLElement> {
  await openDisplayMenu();

  return within(await screen.findByLabelText("Display menu")).findByRole(
    "button",
    { name },
    BUILDER_WAIT,
  );
}

/**
 * Finds a Layout menu row by its value, such as `layout:table` or `scale:year`, opening the menu as needed.
 */
export async function findLayoutOption(value: string): Promise<HTMLElement> {
  if (screen.queryByLabelText("Layout menu") === null) {
    fireEvent.click(
      within(await findToolbar()).getByRole("button", { name: "Layout" }),
    );
  }

  return waitFor(() => {
    const row = document.querySelector<HTMLElement>(
      `[role="treeitem"][data-value="${value}"]`,
    );

    if (row === null) {
      throw new Error(`No layout option valued ${value}`);
    }

    return row;
  }, BUILDER_WAIT);
}

/**
 * Waits for an event pill matching a name in the month's groups, and returns the first.
 */
export async function findMonthEvent(name: RegExp): Promise<HTMLElement> {
  const [first] = await findMonthEvents(name);

  if (first === undefined) {
    throw new Error(`No event matches ${String(name)}`);
  }

  return first;
}

/**
 * Waits for an event pill matching a name in the month's groups, which open a level at a time, and returns all that match.
 */
export async function findMonthEvents(name: RegExp): Promise<HTMLElement[]> {
  return waitFor(() => {
    const found = queryMonthEvents(name);

    if (found.length === 0) {
      throw new Error(`No event matches ${String(name)}`);
    }

    return found;
  }, MONTH_WAIT);
}

/**
 * Waits, without clicking, until an open Display menu's symbols button reads as pressed.
 */
export async function findPickedDisplaySymbol(
  name: string,
): Promise<HTMLElement> {
  return waitFor(() => {
    const button = within(screen.getByLabelText("Display menu")).getByRole(
      "button",
      { name },
    );

    if (button.getAttribute("aria-pressed") !== "true") {
      throw new Error(`${name} is not the symbols drawn`);
    }

    return button;
  }, BUILDER_WAIT);
}

/**
 * Finds the calendar's one toolbar row.
 */
export async function findToolbar(): Promise<HTMLElement> {
  return screen.findByTestId("calendar-toolbar", {}, BUILDER_WAIT);
}

/**
 * Picks a layout by its label from the Layout menu; the Timeline is picked at its default scale, Month.
 */
export async function pickCalendarLayout(label: string): Promise<void> {
  const name = label.toLowerCase();
  const layout = ["day", "month", "week"].includes(name)
    ? `calendar-${name}`
    : name;

  fireEvent.click(
    await findLayoutOption(
      label === "Timeline" ? "scale:month" : `layout:${layout}`,
    ),
  );
}

/**
 * Picks a timeline scale by its label from beneath the Timeline in the Layout menu.
 */
export async function pickTimelineScale(label: string): Promise<void> {
  fireEvent.click(await findLayoutOption(`scale:${label.toLowerCase()}`));
}

/**
 * Opens the month's groups, and returns the first event pill matching a name, or null.
 */
export function queryMonthEvent(name: RegExp): HTMLElement | null {
  return queryMonthEvents(name).at(0) ?? null;
}

/**
 * Opens every group the month shows, and lists the event pills whose text matches a name.
 */
export function queryMonthEvents(name: RegExp): HTMLElement[] {
  // The clicks of one round share a render, since the month redraws for each.
  act(() => {
    for (const pill of document.querySelectorAll<HTMLElement>(
      "[data-testid=calendar-group-pill][aria-expanded=false]",
    )) {
      fireEvent.click(pill);
    }
  });

  return [
    ...document.querySelectorAll<HTMLElement>(
      "[data-testid=calendar-event-pill]",
    ),
  ].filter((pill) => name.test(pill.textContent));
}

/**
 * What the toolbar's Layout pill says is shown, such as "Week".
 */
export async function readCalendarLayout(): Promise<string> {
  const group = await within(await findToolbar()).findByRole("group", {
    name: "Layout",
  });

  return group.textContent.replace(/^Layout/u, "");
}

/**
 * A menu row's own name: the text of its name part, without its note, counts and input.
 */
function getRowName(row: Element): string {
  return (
    row.querySelector('[data-testid="query-option-name"]')?.textContent ?? ""
  ).trim();
}

/**
 * Opens the toolbar's Display menu unless it is open already.
 */
async function openDisplayMenu(): Promise<void> {
  if (screen.queryByLabelText("Display menu") === null) {
    fireEvent.click(
      within(await findToolbar()).getByRole("button", { name: "Display" }),
    );
  }

  await screen.findByLabelText("Display menu", {}, BUILDER_WAIT);
}
