import { DurableObject } from "cloudflare:workers";

const DAY_MS = 24 * 60 * 60 * 1000;
export const INACTIVITY_DAYS = 30;

// Everything we store about a board (tasks come later).
// expiresAt and keepForever are here from day one for auto-delete and paid permanence.
export interface BoardInfo {
  id: string;
  createdAt: number;
  lastActiveAt: number;
  expiresAt: number | null;
  keepForever: boolean;
  status: "active" | "expired";
}

// One BoardRoom per board. Everyone who opens the same link talks to the same room.
export class BoardRoom extends DurableObject<Env> {
  // Creates the board if this room is empty. Returns false if a board already lives here.
  async create(id: string): Promise<boolean> {
    const existing = await this.ctx.storage.get<BoardInfo>("board");
    if (existing) return false;
    const now = Date.now();
    const board: BoardInfo = {
      id,
      createdAt: now,
      lastActiveAt: now,
      expiresAt: now + INACTIVITY_DAYS * DAY_MS,
      keepForever: false,
      status: "active",
    };
    await this.ctx.storage.put("board", board);
    return true;
  }

  // Returns the board, or null if this room was never created.
  // Only reads, so visiting a made-up link stores nothing.
  async get(): Promise<BoardInfo | null> {
    return (await this.ctx.storage.get<BoardInfo>("board")) ?? null;
  }
}