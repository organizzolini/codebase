import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { FacetTurnService } from "./facet-turn.service";

import type { StoredAffirmation } from "../../affirmation-graph.types";
import type { FacetTurns } from "./facet-turn.types";

/** A write that ends when the test says so. */
interface HeldWrite {
  readonly fail: (error: Error) => void;
  readonly finish: (text: string) => void;
  readonly result: Promise<unknown>;
}

/** A service with open turns, and a way to ask for one and hold it. */
async function openTurns(): Promise<{
  hold: (id: string, facetNames: readonly string[]) => HeldWrite;
  instance: FacetTurnService;
  seen: Record<string, string[]>;
  turns: FacetTurns;
}> {
  const { instance } = await buildTestingModule(FacetTurnService);
  const turns = instance.openTurns();
  const seen: Record<string, string[]> = {};

  return {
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
        async (affirmations) => {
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
    const { instance } = await buildTestingModule(FacetTurnService);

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
