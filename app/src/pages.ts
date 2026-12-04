const STYLE = `
  body { font-family: system-ui, sans-serif; margin: 0; background: #1b1d23; color: #e8e6e3; }
  main { max-width: 1000px; margin: 0 auto; padding: 24px; }
  h1 { margin: 0 0 8px; }
  button { font-size: 1.1rem; padding: 10px 20px; border-radius: 8px; border: 0;
           background: #4f8cff; color: white; cursor: pointer; }
  .share { background: #262932; padding: 8px 12px; border-radius: 8px;
           font-family: monospace; word-break: break-all; }
  .columns { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-top: 24px; }
  .column { background: #262932; border-radius: 10px; padding: 12px; min-height: 300px; }
  .column h2 { font-size: 1rem; margin: 0 0 8px; }
  @media (max-width: 700px) { .columns { grid-template-columns: 1fr; } .column { min-height: 120px; } }
`;

function layout(title: string, body: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>${STYLE}</style>
</head>
<body><main>${body}</main></body>
</html>`;
}

const NEW_BOARD_BUTTON = `<form method="post" action="/api/boards"><button type="submit">New board</button></form>`;

export function homePage(): string {
  return layout("TavenBoard", `
<h1>TavenBoard</h1>
<p>A shared To Do / Doing / Done board for your gaming group. No accounts.</p>
${NEW_BOARD_BUTTON}`);
}

// id is already validated (letters, digits and dashes only), so it's safe to put in the page.
export function boardPage(id: string, origin: string): string {
  return layout(`${id} - TavenBoard`, `
<h1>TavenBoard</h1>
<p>Share this link with your group:</p>
<p class="share" data-testid="board-url">${origin}/b/${id}</p>
<div class="columns">
  <section class="column" data-column="todo"><h2>To Do</h2></section>
  <section class="column" data-column="doing"><h2>Doing</h2></section>
  <section class="column" data-column="done"><h2>Done</h2></section>
</div>`);
}

export function notFoundPage(): string {
  return layout("Board not found - TavenBoard", `
<h1>Board not found</h1>
<p>This board doesn't exist. Check the link, or start a new one.</p>
${NEW_BOARD_BUTTON}`);
}
