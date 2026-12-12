import { describe, expect, it } from "vitest";

import { TextArguments } from "./text-argument.entities";
import { TextLookupInput } from "./text-lookup-input.entities";
import { TextConnectionType } from "./text.entities";
import {
  SearchTextsArguments,
  TextsArguments,
} from "./texts-arguments.entities";

describe("text arguments and entities suite", () => {
  it("constructs and instantiates the text argument and input classes", () => {
    expect.hasAssertions();

    const textLookup = new TextLookupInput();
    textLookup.id = "text-1";
    textLookup.slug = "aeneid";

    expect(textLookup.id).toBe("text-1");
    expect(textLookup.slug).toBe("aeneid");

    const textArgs = new TextArguments();
    textArgs.id = "text-1";
    textArgs.slug = "aeneid";
    textArgs.lookup = textLookup;

    expect(textArgs.id).toBe("text-1");
    expect(textArgs.slug).toBe("aeneid");
    expect(textArgs.lookup).toBe(textLookup);

    const textsArgs = new TextsArguments();
    textsArgs.first = 10;
    textsArgs.after = "cursor-1";
    textsArgs.last = 5;
    textsArgs.before = "cursor-0";
    textsArgs.authorId = "author-1";
    textsArgs.parentTextId = "parent-1";

    expect(textsArgs.first).toBe(10);
    expect(textsArgs.after).toBe("cursor-1");
    expect(textsArgs.last).toBe(5);
    expect(textsArgs.before).toBe("cursor-0");
    expect(textsArgs.authorId).toBe("author-1");
    expect(textsArgs.parentTextId).toBe("parent-1");

    const searchTextsArgs = new SearchTextsArguments();
    searchTextsArgs.first = 10;
    searchTextsArgs.after = "cursor-1";
    searchTextsArgs.last = 5;
    searchTextsArgs.before = "cursor-0";
    searchTextsArgs.query = "aeneid";
    searchTextsArgs.authorId = "author-1";

    expect(searchTextsArgs.first).toBe(10);
    expect(searchTextsArgs.after).toBe("cursor-1");
    expect(searchTextsArgs.last).toBe(5);
    expect(searchTextsArgs.before).toBe("cursor-0");
    expect(searchTextsArgs.query).toBe("aeneid");
    expect(searchTextsArgs.authorId).toBe("author-1");
  });

  it("defines the text connection type", () => {
    expect.hasAssertions();
    expect(TextConnectionType).toBeDefined();
  });
});
