import { act, render, screen } from "@testing-library/react";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { useMasonry } from "./use-masonry";

import type { ReactNode } from "react";

/** The cards the browser has yet to tell of. */
const pending = new Set<Element>();
/** Tells the hook of the cards that changed. */
let callback: (changes: ResizeObserverEntry[]) => void = () => {};
/** What the browser would say of the grid, by test. */
let style: CSSStyleDeclaration;
let heights: Record<string, number>;

/** A browser's observer, which tells of a card once it is watched anew. */
class SizeObserver {
  public constructor(packs: ResizeObserverCallback) {
    callback = (changes) => {
      packs(changes, this);
    };
  }
  private readonly watched = new Set<Element>();

  public disconnect = vi.fn<() => void>();

  public observe(card: Element): void {
    if (!this.watched.has(card)) pending.add(card);
    this.watched.add(card);
  }

  public unobserve(card: Element): void {
    this.watched.delete(card);
    pending.delete(card);
  }
}

/** A grid of cards named by their text, the first of which may hold another. */
function Grid({
  cards,
  inner,
  isMasonry = true,
  widths = {},
}: Readonly<{
  cards: readonly string[];
  inner?: ReactNode;
  isMasonry?: boolean;
  widths?: Readonly<Record<string, number>>;
}>): ReactNode {
  const { attach } = useMasonry(isMasonry);

  return (
    <ul ref={attach}>
      {cards.map((card, index) => (
        <li
          key={card}
          data-testid={card}
          data-width={widths[card]}
        >
          {index === 0 ? inner : null}
          <div
            data-testid={`${card} handle`}
            role="separator"
          />
        </li>
      ))}
    </ul>
  );
}

/** Lets the browser reach its next painting, and tell of the cards. */
async function paint(...grown: readonly string[]): Promise<void> {
  await act(async () => {
    await Promise.resolve();
    for (const card of grown) pending.add(screen.getByTestId(card));
    const changes = [...pending].map((target) =>
      Object.assign(Object.create(null) as ResizeObserverEntry, { target }),
    );
    pending.clear();
    callback(changes);
  });
}

/** Where a card was put: its row and column, and how far down. */
function placeOf(card: string): string[] {
  const { gridArea, marginTop } = screen.getByTestId(card).style;

  return [gridArea, marginTop];
}

describe(useMasonry, () => {
  // One observer is made for every grid, so it outlives each test.
  beforeAll(() => {
    vi.stubGlobal("ResizeObserver", SizeObserver);
  });

  beforeEach(() => {
    style = Object.assign(document.createElement("i").style, {
      gridTemplateColumns: "100px 100px",
      rowGap: "8px",
    });
    heights = { a: 50, b: 20, c: 30, d: 40 };

    vi.spyOn(globalThis, "getComputedStyle").mockReturnValue(style);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
      function (this: HTMLElement) {
        return new DOMRect(0, 0, 100, heights[this.dataset["testid"] ?? ""]);
      },
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    pending.clear();
  });

  afterAll(() => {
    vi.unstubAllGlobals();
  });

  it("deals cards across the columns, each right below the one above", async () => {
    render(<Grid cards={["a", "b", "c", "d"]} />);
    await paint();

    expect(["a", "b", "c", "d"].map((card) => placeOf(card))).toStrictEqual([
      ["1 / 1", "0px"],
      ["1 / 2", "0px"],
      ["1 / 1", "58px"],
      ["1 / 2", "28px"],
    ]);
  });

  it("moves only what is below a card that grows", async () => {
    render(<Grid cards={["a", "b", "c", "d"]} />);
    await paint();
    heights["a"] = 500;
    await paint("a");

    expect(placeOf("c")).toStrictEqual(["1 / 1", "508px"]);
    expect(placeOf("d")).toStrictEqual(["1 / 2", "28px"]);
  });

  it("deals the cards again when another number of columns fits", async () => {
    render(<Grid cards={["a", "b", "c"]} />);
    await paint();
    style.gridTemplateColumns = "100px";
    await paint("a", "b", "c");

    expect(placeOf("c")).toStrictEqual(["1 / 1", "86px"]);
  });

  it("places cards that arrive later", async () => {
    const { rerender } = render(<Grid cards={["a", "b"]} />);
    await paint();
    rerender(<Grid cards={["a", "b", "c"]} />);
    await paint();

    expect(placeOf("c")).toStrictEqual(["1 / 1", "58px"]);
  });

  it("deals the same cards again in a new order", async () => {
    const { rerender } = render(<Grid cards={["a", "b", "c"]} />);
    await paint();
    rerender(<Grid cards={["c", "b", "a"]} />);
    await paint();

    expect(placeOf("c")).toStrictEqual(["1 / 1", "0px"]);
    expect(placeOf("a")).toStrictEqual(["1 / 1", "38px"]);
  });

  it("closes up when a card goes", async () => {
    const { rerender } = render(<Grid cards={["a", "b", "c"]} />);
    await paint();
    rerender(<Grid cards={["b", "c"]} />);
    await paint();

    expect(placeOf("c")).toStrictEqual(["1 / 2", "0px"]);
  });

  it("packs a grid and the one around it once each, the inner first", async () => {
    render(
      <Grid
        cards={["a", "b", "c"]}
        inner={<Grid cards={["d"]} />}
      />,
    );
    await paint();
    vi.mocked(getComputedStyle).mockClear();
    heights["a"] = 300;
    await paint("d", "a");

    expect(placeOf("d")).toStrictEqual(["1 / 1", "0px"]);
    expect(placeOf("c")).toStrictEqual(["1 / 1", "308px"]);
    expect(
      vi
        .mocked(getComputedStyle)
        .mock.calls.map(([grid]) => grid.children.length),
    ).toStrictEqual([1, 3]);
  });

  it("packs a wide card below those above all its columns", async () => {
    render(
      <Grid
        cards={["a", "b", "c", "d"]}
        widths={{ c: 2 }}
      />,
    );
    await paint();

    expect(placeOf("c")).toStrictEqual(["1 / 1 / auto / span 2", "58px"]);
    expect(placeOf("d")).toStrictEqual(["1 / 1", "96px"]);
  });

  it("puts a card too wide for the rest of its row against the end", async () => {
    style.gridTemplateColumns = "100px 100px 100px";
    render(
      <Grid
        cards={["a", "b", "c", "d"]}
        widths={{ c: 2 }}
      />,
    );
    await paint();

    expect(placeOf("c")).toStrictEqual(["1 / 2 / auto / span 2", "28px"]);
    expect(placeOf("d")).toStrictEqual(["1 / 1", "58px"]);
  });

  it("keeps a card within the columns that fit, and tells its handle", async () => {
    render(
      <Grid
        cards={["a", "b"]}
        widths={{ a: 5 }}
      />,
    );
    await paint();
    const handle = screen.getByTestId("a handle");

    expect(placeOf("a")).toStrictEqual(["1 / 1 / auto / span 2", "0px"]);
    expect(handle.getAttribute("aria-valuenow")).toBe("2");
    expect(handle.getAttribute("aria-valuemax")).toBe("2");
    expect(screen.getByTestId("a").dataset["last"]).toBe("");
    expect(screen.getByTestId("b").dataset["last"]).toBeUndefined();
  });

  it("hides the handles when only one column fits", async () => {
    style.gridTemplateColumns = "100px";
    render(<Grid cards={["a"]} />);
    await paint();

    expect(screen.getByTestId("a handle").hidden).toBe(true);
  });

  it("puts the cards back in rows once no longer a grid", async () => {
    const { rerender } = render(<Grid cards={["a", "b", "c"]} />);
    await paint();
    rerender(
      <Grid
        cards={["a", "b", "c"]}
        isMasonry={false}
      />,
    );

    expect(placeOf("c")).toStrictEqual(["", ""]);
  });
});
