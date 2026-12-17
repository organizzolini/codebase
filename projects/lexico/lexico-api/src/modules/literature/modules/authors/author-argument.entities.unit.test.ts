import { describe, expect, it } from "vitest";

import {
  AuthorArguments,
  SearchAuthorsArguments,
} from "./author-argument.entities";
import { AuthorLookupInput } from "./author-lookup-input.entities";
import { AuthorConnectionType } from "./author.entities";

describe("author arguments and entities suite", () => {
  it("constructs and instantiates the author argument and input classes", () => {
    expect.hasAssertions();

    const authorLookup = new AuthorLookupInput();
    authorLookup.id = "author-1";
    authorLookup.slug = "virgil";

    expect(authorLookup.id).toBe("author-1");
    expect(authorLookup.slug).toBe("virgil");

    const authorArgs = new AuthorArguments();
    authorArgs.id = "author-1";
    authorArgs.slug = "virgil";
    authorArgs.lookup = authorLookup;

    expect(authorArgs.id).toBe("author-1");
    expect(authorArgs.slug).toBe("virgil");
    expect(authorArgs.lookup).toBe(authorLookup);

    const searchAuthorsArgs = new SearchAuthorsArguments();
    searchAuthorsArgs.first = 10;
    searchAuthorsArgs.after = "cursor-1";
    searchAuthorsArgs.last = 5;
    searchAuthorsArgs.before = "cursor-0";
    searchAuthorsArgs.query = "virgil";

    expect(searchAuthorsArgs.first).toBe(10);
    expect(searchAuthorsArgs.after).toBe("cursor-1");
    expect(searchAuthorsArgs.last).toBe(5);
    expect(searchAuthorsArgs.before).toBe("cursor-0");
    expect(searchAuthorsArgs.query).toBe("virgil");
  });

  it("defines the author connection type", () => {
    expect.hasAssertions();
    expect(AuthorConnectionType).toBeDefined();
  });
});
