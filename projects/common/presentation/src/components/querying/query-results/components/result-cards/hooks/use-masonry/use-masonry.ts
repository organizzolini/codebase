import type { UseMasonryResult } from "./use-masonry.types";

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
  return { attach: isMasonry ? keepPacked : undefined };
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

/** Packs one grid: its cards share a row, each pushed below those above it in its column. */
function packCards(grid: Element): void {
  const cards = grid.querySelectorAll<HTMLElement>(":scope > li");
  // Cards in columns of their own would add to the columns that fit, and
  // left with their margins would make the page jump as it is measured.
  for (const card of cards) card.removeAttribute("style");

  const { gridTemplateColumns, rowGap } = getComputedStyle(grid);
  const columns = gridTemplateColumns.split(" ").length;
  const gap = Number.parseFloat(rowGap) || 0;
  // Where each card ends. All are read before any is written, so the browser
  // lays the grid out once.
  const ends: number[] = [];

  for (const [index, card] of cards.entries()) {
    const { height } = card.getBoundingClientRect();
    ends.push((ends[index - columns] ?? 0) + height + gap);
  }
  for (const [index, card] of cards.entries()) {
    card.style.gridArea = `1 / ${(index % columns) + 1}`;
    card.style.marginTop = `${ends[index - columns] ?? 0}px`;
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
