import { generateBoardId, normalizeBoardId } from "./boardId";
import { homePage, boardPage, notFoundPage } from "./pages";

// Cloudflare needs the room class exported from the main file.
export { BoardRoom } from "./boardRoom";

const MAX_CREATE_ATTEMPTS = 5;

function html(body: string, status = 200): Response {
  return new Response(body, {
    status,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

// Every board ID always maps to the same room.
function roomFor(env: Env, id: string) {
  return env.BOARD.get(env.BOARD.idFromName(id));
}

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);

    // Home page
    if (url.pathname === "/" && request.method === "GET") {
      return html(homePage());
    }

    // "New board" button: pick an unused ID, create the room, send the player there.
    if (url.pathname === "/api/boards" && request.method === "POST") {
      for (let attempt = 0; attempt < MAX_CREATE_ATTEMPTS; attempt++) {
        const id = generateBoardId();
        if (await roomFor(env, id).create(id)) {
          return Response.redirect(new URL(`/b/${id}`, url).toString(), 303);
        }
        // ID already taken (very rare): try another one.
      }
      return new Response("Could not create a board, please try again.", { status: 503 });
    }

    // Live connection for a board: /b/brave-otter-lantern-42/ws
    const wsMatch = url.pathname.match(/^\/b\/([^/]+)\/ws$/);
    if (wsMatch) {
      const id = normalizeBoardId(wsMatch[1]);
      if (!id || id !== wsMatch[1]) return new Response("Board not found", { status: 404 });
      return roomFor(env, id).fetch(request);
    }

    // Board page: /b/brave-otter-lantern-42
    const match = url.pathname.match(/^\/b\/([^/]+)\/?$/);
    if (match && request.method === "GET") {
      const id = normalizeBoardId(match[1]);
      if (!id) return html(notFoundPage(), 404);
      if (id !== match[1]) {
        // e.g. Brave-Otter-Lantern-42 -> brave-otter-lantern-42
        return Response.redirect(new URL(`/b/${id}`, url).toString(), 301);
      }
      const board = await roomFor(env, id).get();
      if (!board) return html(notFoundPage(), 404);
      return html(boardPage(board.id, url.origin));
    }

    return html(notFoundPage(), 404);
  },
} satisfies ExportedHandler<Env>;
