import { describe, expect, it, vi } from "vitest";

import { InferenceService } from "@codebase/inference";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PromptService } from "../../../prompt/prompt.service";
import { FacetAssignmentService } from "../facet-assignment/facet-assignment.service";

import { FacetTurnService } from "./facet-turn.service";

import type { StoredAffirmation } from "../../affirmation-graph.types";
import type { FacetTurn, FacetTurns } from "./facet-turn.types";

const moduleOptions = {
  mocks: [InferenceService, PromptService],
  providers: [FacetAssignmentService],
};
const FACETS = ["Rose", "Cliff", "Dog", "Moon"].map((name) => ({
  imagery: `${name} imagery`,
  lesson: `${name} lesson`,
  name,
}));

/** A write that ends when the test says so. */
interface HeldWrite {
  readonly fail: (error: Error) => void;
  readonly finish: (text: string) => void;
  readonly result: Promise<unknown>;
}

/** A service with open turns, and a way to ask for one and hold it. */
async function openTurns(): Promise<{
  held: Record<string, FacetTurn>;
  hold: (id: string, facetNames: readonly string[]) => HeldWrite;
  instance: FacetTurnService;
  seen: Record<string, string[]>;
  turns: FacetTurns;
}> {
  const { instance } = await buildTestingModule(
    FacetTurnService,
    moduleOptions,
  );
  const turns = instance.openTurns();
  const held: Record<string, FacetTurn> = {};
  const seen: Record<string, string[]> = {};

  return {
    held,
    hold: (id, facetNames) => {
      let fail: HeldWrite["fail"] = () => undefined;
      let finish: HeldWrite["finish"] = () => undefined;
      const promise = new Promise<string>((resolve, reject) => {
        fail = reject;
        finish = resolve;
      });
      const result = instance.takeTurn(
        turns,
        facetNames,
        async (affirmations, turn) => {
          held[id] = turn;
          seen[id] = affirmations.map(({ text }) => text);
          const text = await promise;

          return {
            storedAffirmations: [stored(id, facetNames[0] ?? "", text)],
          };
        },
      );

      return { fail, finish, result };
    },
    instance,
    seen,
    turns,
  };
}

/** Lets every turn that can start do so. */
async function settle(): Promise<void> {
  await new Promise((resolve) => {
    setImmediate(resolve);
  });
}

/** A stored affirmation whose id is its grammar's. */
function stored(
  id: string,
  facetName: string,
  text: string,
): StoredAffirmation {
  return { facetName, grammarId: id, id, rank: 1, text };
}

describe(FacetTurnService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      FacetTurnService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(FacetTurnService);
  });

  it("makes a write that shares a facet wait, then shows it the finished affirmation", async () => {
    expect.hasAssertions();

    const { hold, seen } = await openTurns();
    const first = hold("one", ["Rose", "Cliff"]);
    const second = hold("two", ["Dog", "Rose"]);

    await settle();

    expect(Object.keys(seen)).toStrictEqual(["one"]);

    first.finish("I carry the rose");
    await settle();

    expect(seen["two"]).toStrictEqual(["I carry the rose"]);

    second.finish("I walk with the dog");
    await second.result;
  });

  it("starts an unrelated write in place of one that has to wait", async () => {
    expect.hasAssertions();

    const { hold, seen } = await openTurns();
    const first = hold("one", ["Rose"]);
    const second = hold("two", ["Rose"]);
    const third = hold("three", ["Dog"]);

    await settle();

    expect(Object.keys(seen)).toStrictEqual(["one", "three"]);

    for (const write of [first, second, third]) {
      write.finish("I am here");
    }

    await Promise.all([first.result, second.result, third.result]);

    expect(Object.keys(seen)).toStrictEqual(["one", "three", "two"]);
  });

  it("runs at most four writes at once", async () => {
    expect.hasAssertions();

    const { hold, seen } = await openTurns();
    const writes = ["a", "b", "c", "d", "e"].map((id) => hold(id, [id]));

    await settle();

    expect(Object.keys(seen)).toStrictEqual(["a", "b", "c", "d"]);

    writes[2]?.finish("I am free");
    await settle();

    expect(Object.keys(seen)).toStrictEqual(["a", "b", "c", "d", "e"]);

    for (const write of writes) {
      write.finish("I am here");
    }

    await Promise.all(writes.map(async ({ result }) => result));
  });

  it("replaces a rewritten affirmation in the record instead of adding to it", async () => {
    expect.hasAssertions();

    const { hold, turns } = await openTurns();

    for (const text of ["I carry the rose", "I set the rose down"]) {
      const write = hold("one", ["Rose"]);

      write.finish(text);
      await write.result;
    }

    expect(turns.affirmations).toStrictEqual([
      stored("one", "Rose", "I set the rose down"),
    ]);
  });

  it("fails every waiting write when one fails, so none of them starts", async () => {
    expect.hasAssertions();

    const { hold, seen } = await openTurns();
    const first = hold("one", ["Rose"]);
    const second = hold("two", ["Rose"]);
    const results = Promise.allSettled([first.result, second.result]);

    first.fail(new Error("model unavailable"));

    await expect(results).resolves.toStrictEqual([
      { reason: new Error("model unavailable"), status: "rejected" },
      { reason: new Error("model unavailable"), status: "rejected" },
    ]);
    expect(Object.keys(seen)).toStrictEqual(["one"]);
  });

  it("swaps a stuck facet for the least-used one no write has, and lets the next write take the stuck one", async () => {
    expect.hasAssertions();

    const { held, hold, instance, seen, turns } = await openTurns();
    const plan = [["Rose", "Cliff"], ["Dog"], ["Rose"], ["Cliff"]].map(
      (names) => FACETS.filter(({ name }) => names.includes(name)),
    );
    const first = hold("one", ["Rose", "Cliff"]);
    const second = hold("two", ["Dog"]);
    const third = hold("three", ["Rose"]);

    await settle();

    expect(Object.keys(seen)).toStrictEqual(["one", "two"]);

    const turn = held["one"];

    expect.assert(turn);

    const swap = instance.swapFacet(turns, turn, {
      facets: FACETS,
      plan,
      stuckName: "Rose",
    });

    expect(swap?.facet.name).toBe("Moon");
    expect(turn.facetNames).toStrictEqual(["Moon", "Cliff"]);

    await settle();

    expect(Object.keys(seen)).toStrictEqual(["one", "two", "three"]);

    // Every other facet is stuck or being written from.
    expect(
      instance.swapFacet(turns, turn, {
        facets: FACETS,
        plan,
        stuckName: "Moon",
      }),
    ).toBeUndefined();
    expect(turn.facetNames).toStrictEqual(["Moon", "Cliff"]);

    for (const write of [first, second, third]) {
      write.finish("I am here");
    }

    await Promise.all([first.result, second.result, third.result]);

    const last = hold("four", ["Cliff"]);

    await settle();

    const lastTurn = held["four"];

    expect.assert(lastTurn);

    // Rose and Moon got stuck, so only Dog is left; it comes with what was written from it.
    expect(
      instance.swapFacet(turns, lastTurn, {
        facets: FACETS,
        plan,
        stuckName: "Cliff",
      }),
    ).toStrictEqual({ affirmations: turns.affirmations, facet: FACETS[2] });

    last.finish("I am here");
    await last.result;
  });

  it("counts earlier swaps as uses of a facet", async () => {
    expect.hasAssertions();

    const { held, hold, instance, turns } = await openTurns();
    const swapped: (string | undefined)[] = [];

    for (const [id, name] of [
      ["one", "Rose"],
      ["two", "Moon"],
    ] as const) {
      const write = hold(id, [name]);

      await settle();

      const turn = held[id];

      expect.assert(turn);

      swapped.push(
        instance.swapFacet(turns, turn, {
          facets: FACETS,
          plan: [],
          stuckName: name,
        })?.facet.name,
      );
      write.finish("I am here");
      await write.result;
    }

    // Cliff comes first in facet order, but the first swap used it.
    expect(swapped).toStrictEqual(["Cliff", "Dog"]);
  });

  it("shuffles without losing an item or changing the list it was given", async () => {
    expect.hasAssertions();

    const { instance } = await openTurns();
    const items = ["a", "b", "c"];
    const random = vi
      .spyOn(Math, "random")
      .mockReturnValueOnce(0.9)
      .mockReturnValueOnce(0.1)
      .mockReturnValueOnce(0.5);
    const shuffled = instance.shuffle(items);

    random.mockRestore();

    expect(shuffled).toStrictEqual(["b", "c", "a"]);
    expect(items).toStrictEqual(["a", "b", "c"]);
  });
});
