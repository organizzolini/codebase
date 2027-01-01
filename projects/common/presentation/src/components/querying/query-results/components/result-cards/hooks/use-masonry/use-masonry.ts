import type { CardPlace, UseMasonryResult } from "./use-masonry.types";

// 🧩 Hook

/**
 * Packs the cards of a CSS grid into its columns, dealt left to right, and again whenever one changes.
 */
export function useMasonry(isMasonry: boolean): UseMasonryResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { attach: isMasonry ? keepPacked : undefined, pack: packCards };
}

// 🔏 Private Functions

/** Watches every grid's cards; made late, as servers have none. */
let sizes: ResizeObserver | undefined;

/** Packs a grid as its cards come, go, move and change size, until detached. */
function keepPacked(grid: HTMLUListElement): () => void {
  const watched = (sizes ??= new ResizeObserver(packResized));
  // Watching a card tells of it before the browser paints. One already watched
  // is let go first, or a card that only moved would not be told of.
  const arrivals = new MutationObserver((changes) => {
    for (const { removedNodes } of changes) {
      for (const card of removedNodes) {
        if (card instanceof Element) watched.unobserve(card);
      }
    }
    for (const card of grid.children) {
      watched.unobserve(card);
      watched.observe(card);
    }
  });

  grid.dataset["masonry"] = "";
  // A new width resizes the cards too, so they alone are watched.
  for (const card of grid.children) watched.observe(card);
  arrivals.observe(grid, { childList: true });

  return (): void => {
    arrivals.disconnect();
    delete grid.dataset["masonry"];
    for (const card of grid.children) {
      watched.unobserve(card);
      card.removeAttribute("style");
    }
  };
}

/** Tells a card's handle how wide the card is, and whether it ends its row. */
function markCard(card: HTMLElement, place: Readonly<CardPlace>): void {
  const { column, columns, width } = place;
  const handle = card.querySelector<HTMLElement>(":scope > [role=separator]");

  card.toggleAttribute("data-last", column + width === columns);
  if (!handle) return;
  handle.hidden = columns === 1;
  handle.setAttribute("aria-valuemax", String(columns));
  handle.setAttribute("aria-valuenow", String(width));
}

/** Each card's width in columns, and how tall it is at that width. */
function measureCards(
  cards: readonly HTMLElement[],
  columns: number,
): { card: HTMLElement; height: number; width: number }[] {
  const sized: { card: HTMLElement; height: number; width: number }[] = [];

  for (const card of cards) {
    const width = Math.min(Number(card.dataset["width"] ?? 1), columns);
    if (width > 1) card.style.gridColumnEnd = `span ${width}`;
    sized.push({ card, height: 0, width });
  }
  // All are read after any is widened and before any is placed, so the
  // browser lays the grid out once.
  for (const size of sized) {
    size.height = size.card.getBoundingClientRect().height;
  }

  return sized;
}

/** Packs one grid: its cards share a row, each pushed below those above it in its columns. */
function packCards(grid: Element): void {
  const cards = grid.querySelectorAll<HTMLElement>(":scope > li");
  // Cards in columns of their own would add to the columns that fit, and
  // left with their margins would make the page jump as it is measured.
  for (const card of cards) card.removeAttribute("style");

  const { gridTemplateColumns, rowGap } = getComputedStyle(grid);
  const columns = gridTemplateColumns.split(" ").length;
  const gap = Number.parseFloat(rowGap) || 0;
  const sized = measureCards([...cards], columns);
  // Where the last card of each column ends.
  const ends = Array.from({ length: columns }, () => 0);
  let next = 0;

  for (const { card, height, width } of sized) {
    // One too wide for what is left of the row is put against its end.
    const column = Math.min(next, columns - width);
    const top = Math.max(...ends.slice(column, column + width));

    ends.fill(top + height + gap, column, column + width);
    next = (column + width) % columns;
    card.style.gridArea = `1 / ${column + 1}${width > 1 ? ` / auto / span ${width}` : ""}`;
    card.style.marginTop = `${top}px`;
    markCard(card, { column, columns, width });
  }
}

/** Packs each grid of the cards that changed, and those around it, whose cards grow with it. */
function packResized(changes: readonly ResizeObserverEntry[]): void {
  const grids = new Set<Element>();

  for (const { target } of changes) {
    let grid = target.parentElement;
    while (grid && !grids.has(grid)) {
      grids.add(grid);
      grid = grid.parentElement?.closest<HTMLElement>("[data-masonry]") ?? null;
    }
  }
  // A page lists a grid before those inside it, which are packed first.
  const drawn = document.querySelectorAll("[data-masonry]");
  for (let index = drawn.length - 1; index >= 0; index -= 1) {
    const grid = drawn[index];
    if (grid && grids.has(grid)) packCards(grid);
  }
}
