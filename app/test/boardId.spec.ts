import { describe, it, expect } from "vitest";
import { generateBoardId, normalizeBoardId, ADJECTIVES, ANIMALS, OBJECTS } from "../src/boardId";

describe("generateBoardId", () => {
  it("always matches the word-word-word-NN format", () => {
    for (let i = 0; i < 200; i++) {
      expect(generateBoardId()).toMatch(/^[a-z]+-[a-z]+-[a-z]+-\d{2}$/);
    }
  });

  it("1,000 generated IDs are (almost always) all different", () => {
    const ids = new Set(Array.from({ length: 1000 }, () => generateBoardId()));
    // Random IDs can very rarely repeat; the server will guarantee uniqueness
    // by checking for an existing board and retrying. Here we check randomness is healthy.
    expect(ids.size).toBeGreaterThanOrEqual(995);
  });
});

describe("word lists", () => {
  const lists: [string, readonly string[]][] = [
    ["adjectives", ADJECTIVES],
    ["animals", ANIMALS],
    ["objects", OBJECTS],
  ];
  for (const [name, list] of lists) {
    it(`${name}: 100 unique lowercase words`, () => {
      expect(list.length).toBe(100);
      expect(new Set(list).size).toBe(list.length);
      for (const word of list) expect(word).toMatch(/^[a-z]+$/);
    });
  }

  it("contains no game trademarks", () => {
    const banned = ["minecraft", "valheim", "creeper", "enderman", "terraria", "fortnite"];
    const all = [...ADJECTIVES, ...ANIMALS, ...OBJECTS];
    for (const word of banned) expect(all).not.toContain(word);
  });
});

describe("normalizeBoardId", () => {
  it("accepts valid IDs and lowercases / trims them", () => {
    expect(normalizeBoardId("brave-otter-lantern-42")).toBe("brave-otter-lantern-42");
    expect(normalizeBoardId("Brave-Otter-Lantern-42")).toBe("brave-otter-lantern-42");
    expect(normalizeBoardId("  brave-otter-lantern-42 ")).toBe("brave-otter-lantern-42");
  });

  it("rejects anything that isn't a board ID", () => {
    for (const bad of ["", "1", "brave-otter-42", "brave-otter-lantern-4", "brave-otter-lantern-420", "../etc/passwd", "brave otter lantern 42"]) {
      expect(normalizeBoardId(bad)).toBeNull();
    }
  });
});