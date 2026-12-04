import { SELF } from "cloudflare:test";
import { describe, it, expect } from "vitest";

const BASE = "https://example.com";
const ID_PATH = /^\/b\/[a-z]+-[a-z]+-[a-z]+-\d{2}$/;

// Presses "New board" and returns the board's path, e.g. /b/brave-otter-lantern-42
async function createBoard(): Promise<string> {
  const res = await SELF.fetch(`${BASE}/api/boards`, { method: "POST", redirect: "manual" });
  expect(res.status).toBe(303);
  const path = new URL(res.headers.get("location") ?? "").pathname;
  expect(path).toMatch(ID_PATH);
  return path;
}

describe("S1.1 Create a board", () => {
  it("home page shows a New board button", async () => {
    const res = await SELF.fetch(BASE);
    expect(res.status).toBe(200);
    expect(await res.text()).toContain("New board");
  });

  it("New board sends you to /b/<word-word-word-NN>", async () => {
    await createBoard();
  });

  it("a new board shows To Do, Doing and Done", async () => {
    const path = await createBoard();
    const res = await SELF.fetch(BASE + path);
    expect(res.status).toBe(200);
    const body = await res.text();
    for (const column of ["To Do", "Doing", "Done"]) expect(body).toContain(column);
  });

  it("reloading the board URL shows the same board", async () => {
    const path = await createBoard();
    const id = path.slice(3); // drop the "/b/"
    for (let i = 0; i < 3; i++) {
      const res = await SELF.fetch(BASE + path);
      expect(res.status).toBe(200);
      expect(await res.text()).toContain(id);
    }
  });

  it("20 new boards all get different IDs", async () => {
    const paths = new Set<string>();
    for (let i = 0; i < 20; i++) paths.add(await createBoard());
    expect(paths.size).toBe(20);
  });
});

describe("S1.6 Invalid board ID", () => {
  it("a well-formed ID that was never created shows Board not found", async () => {
    const res = await SELF.fetch(`${BASE}/b/quiet-otter-lantern-07`);
    expect(res.status).toBe(404);
    expect(await res.text()).toContain("Board not found");
  });

  it("malformed IDs show Board not found", async () => {
    for (const bad of ["/b/1", "/b/not-a-board", "/b/brave-otter-lantern-420"]) {
      const res = await SELF.fetch(BASE + bad);
      expect(res.status).toBe(404);
    }
  });
});

describe("S1.2 Join by link", () => {
  it("a mixed-case link redirects to the lowercase board", async () => {
    const path = await createBoard();
    const shouty = "/b/" + path.slice(3).toUpperCase();
    const res = await SELF.fetch(BASE + shouty, { redirect: "manual" });
    expect(res.status).toBe(301);
    expect(new URL(res.headers.get("location") ?? "").pathname).toBe(path);
  });
});