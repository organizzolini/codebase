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

/** The open attribute menu's row of a slug. */
export function attributeRowElement(slug: string): HTMLElement {
  const found = screen
    .queryAllByRole("treeitem")
    .find((item) => item.dataset["slug"] === slug);

  if (found === undefined) throw new Error(`No row of ${slug}.`);

  return found;
}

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

/** The name of a Group facet, which opens its actions; facets of one date share it, told apart by place. */
export async function findFacetName(
  name: string,
  at = 0,
): Promise<HTMLElement> {
  return waitFor(() => {
    const found = within(
      screen.getByRole("group", { name: "Group" }),
    ).getAllByRole("button", {
      name,
    })[at];

    if (found === undefined) throw new Error(`No facet named ${name}`);

    return found;
  }, BUILDER_WAIT);
}

/**
 * Finds a Layout menu row by its value, such as `table`, opening the menu and the branch that holds it as needed.
 */
export async function findLayoutOption(value: string): Promise<HTMLElement> {
  if (screen.queryByLabelText("Layout menu") === null) {
    fireEvent.click(
      within(await findToolbar()).getByRole("button", { name: "Layout" }),
    );
  }

  const branches = within(
    await screen.findByLabelText("Layout menu", {}, BUILDER_WAIT),
  ).getAllByRole("treeitem", { expanded: false });

  // Each branch pressed shows its rows in place of the last one's.
  for (const branch of branches) {
    if (queryLayoutRow(value) !== null) break;

    fireEvent.click(branch);
  }

  return findLayoutRow(value);
}

/** Waits for a row of the open Layout menu by its value, as Calendar and Timeline name theirs alike. */
export async function findLayoutRow(value: string): Promise<HTMLElement> {
  return waitFor(() => {
    const row = queryLayoutRow(value);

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
 * Waits for an event pill matching a name in the month's groups, which open a facet at a time, and returns all that match.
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
 * Finds a top-level row of the Settings menu, such as a switch, opening the menu as needed.
 */
export async function findSettingsRow(label: string): Promise<HTMLElement> {
  await openSettingsMenu();

  return waitFor(() => {
    const row = screen
      .getAllByRole("treeitem")
      .find(
        (item) =>
          item.getAttribute("aria-level") === "1" &&
          readRowName(item) === label,
      );

    if (row === undefined) {
      throw new Error(`No row named ${label}`);
    }

    return row;
  }, BUILDER_WAIT);
}

/**
 * Finds the calendar's one toolbar row.
 */
export async function findToolbar(): Promise<HTMLElement> {
  return screen.findByTestId("calendar-toolbar", {}, BUILDER_WAIT);
}

/** Presses a row by its name, opening what is beneath it. */
export async function openAttributeRow(slug: string): Promise<void> {
  fireEvent.click(await waitFor(() => attributeRowElement(slug), BUILDER_WAIT));
}

/** Opens a strip's attribute menu from its opener. */
export async function openStripMenu(
  title: "Filter" | "Group" | "Select" | "Sort",
): Promise<HTMLElement> {
  fireEvent.click(
    within(await screen.findByRole("group", { name: title })).getByRole(
      "button",
      { name: title },
    ),
  );

  return screen.findByTestId("attribute-menu", {}, BUILDER_WAIT);
}

/**
 * Picks a layout by its label from the Layout menu.
 */
export async function pickCalendarLayout(label: string): Promise<void> {
  const name = label.toLowerCase();
  const layout = ["day", "month", "week", "year"].includes(name)
    ? `calendar-${name}`
    : name;

  fireEvent.click(await findLayoutOption(layout));
  // The menu closes on a pick, so the next one opens it again.
  await waitFor(() => {
    if (screen.queryByLabelText("Layout menu") !== null) {
      throw new Error("The Layout menu is still open");
    }
  }, BUILDER_WAIT);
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
 * The table rows holding cells of a test id, each once however many of its columns do.
 */
export function queryTableRows(testId: string): HTMLElement[] {
  return [
    ...new Set(
      screen
        .queryAllByTestId(testId)
        .flatMap((cell) => cell.closest("tr") ?? []),
    ),
  ];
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

/** Ticks a row's box. */
export async function tickAttributeRow(slug: string): Promise<void> {
  const row = await waitFor(() => attributeRowElement(slug), BUILDER_WAIT);

  fireEvent.click(row.querySelector('[data-slot="attribute-box"]') ?? row);
}

/**
 * Opens the toolbar's Settings menu unless it is open already.
 */
async function openSettingsMenu(): Promise<void> {
  if (screen.queryByLabelText("Settings menu") === null) {
    fireEvent.click(
      within(await findToolbar()).getByRole("button", { name: "Settings" }),
    );
  }

  await screen.findByLabelText("Settings menu", {}, BUILDER_WAIT);
}

/** A row of the open Layout menu by its value, if it shows. */
function queryLayoutRow(value: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(
    `[role="treeitem"][data-value="${value}"]`,
  );
}

/**
 * A menu row's own name: the text that labels it, without its note.
 */
function readRowName(row: Element): string {
  const labelled = row.getAttribute("aria-labelledby") ?? "";

  return (row.querySelector(`[id="${labelled}"]`)?.textContent ?? "").trim();
}
