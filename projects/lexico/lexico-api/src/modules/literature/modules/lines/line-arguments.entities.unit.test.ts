import { describe, expect, it } from "vitest";

import {
  LinesArguments,
  SearchLinesArguments,
} from "./line-arguments.entities";
import { LineConnectionType } from "./line.entities";
import { LinesRangeInput } from "./lines-range-input.entities";

describe("line arguments and entities suite", () => {
  it("constructs and instantiates the line argument and input classes", () => {
    expect.hasAssertions();

    const lineRangeInput = new LinesRangeInput();
    lineRangeInput.startIndex = 1;
    lineRangeInput.endIndex = 10;

    expect(lineRangeInput.startIndex).toBe(1);
    expect(lineRangeInput.endIndex).toBe(10);

    const linesArgs = new LinesArguments();
    linesArgs.first = 10;
    linesArgs.after = "cursor-1";
    linesArgs.last = 5;
    linesArgs.before = "cursor-0";
    linesArgs.textId = "text-1";
    linesArgs.range = lineRangeInput;

    expect(linesArgs.first).toBe(10);
    expect(linesArgs.after).toBe("cursor-1");
    expect(linesArgs.last).toBe(5);
    expect(linesArgs.before).toBe("cursor-0");
    expect(linesArgs.textId).toBe("text-1");
    expect(linesArgs.range).toBe(lineRangeInput);

    const searchLinesArgs = new SearchLinesArguments();
    searchLinesArgs.first = 10;
    searchLinesArgs.after = "cursor-1";
    searchLinesArgs.last = 5;
    searchLinesArgs.before = "cursor-0";
    searchLinesArgs.query = "arma";
    searchLinesArgs.textId = "text-1";

    expect(searchLinesArgs.first).toBe(10);
    expect(searchLinesArgs.after).toBe("cursor-1");
    expect(searchLinesArgs.last).toBe(5);
    expect(searchLinesArgs.before).toBe("cursor-0");
    expect(searchLinesArgs.query).toBe("arma");
    expect(searchLinesArgs.textId).toBe("text-1");
  });

  it("defines the line connection type", () => {
    expect.hasAssertions();
    expect(LineConnectionType).toBeDefined();
  });
});
