import express from "express";

const app = express();
const PORT = 3000;

app.use(express.urlencoded({ extended: true }));

// In-memory shortcuts store
const shortcuts = new Map<string, string>();

// Seed with a few examples
shortcuts.set("design-system", "https://figma.com");
shortcuts.set("oncall", "https://pagerduty.com");
shortcuts.set("payroll", "https://workday.com");

// --- HTML template helper ---
function renderPage(shortcuts: [string, string][]): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>go/ — Shortcuts</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f5f5f5; color: #333; padding: 2rem; }
    .container { max-width: 600px; margin: 0 auto; }
    h1 { font-size: 1.5rem; margin-bottom: 1rem; }
    .card { background: #fff; border-radius: 8px; padding: 1.5rem; box-shadow: 0 1px 3px rgba(0,0,0,.1); }
    form { display: flex; gap: .5rem; margin-bottom: 1rem; }
    input, button { font-size: .875rem; padding: .5rem .75rem; border-radius: 6px; }
    input { flex: 1; border: 1px solid #ccc; }
    button { background: #0070f3; color: #fff; border: none; cursor: pointer; }
    button:hover { background: #005ad3; }
    ul { list-style: none; }
    li { padding: .5rem 0; border-bottom: 1px solid #eee; display: flex; align-items: center; gap: .5rem; }
    li:last-child { border-bottom: none; }
    .name { font-weight: 600; font-family: monospace; }
    .url { color: #666; font-size: .75rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .empty { color: #999; font-style: italic; }
    .error { color: #e00; font-size: .875rem; margin-top: .5rem; }
  </style>
</head>
<body>
  <div class="container">
    <h1>go/ — URL Shortcuts</h1>
    <div class="card">
      <form method="POST" action="/">
        <input type="text" name="name" placeholder="shortcut name (e.g. jira)" required />
        <input type="url" name="url" placeholder="https://example.com" required />
        <button type="submit">Create</button>
      </form>

      ${
        shortcuts.length === 0
          ? '<p class="empty">No shortcuts yet.</p>'
          : `<ul>${shortcuts
              .map(
                ([name, url]) =>
                  `<li><span class="name">go/${name}</span> → <span class="url"><a href="/${name}" target="_blank" rel="noopener noreferrer">${url}</a></span></li>`
              )
              .join("")}</ul>`
      }
    </div>
  </div>
</body>
</html>`;
}

// --- Routes ---

// GET / — list all shortcuts (HTML page)
app.get("/", (_req, res) => {
  const entries = [...shortcuts.entries()];
  res.send(renderPage(entries));
});

// POST / — create a shortcut
app.post("/", (req, res) => {
  const { name, url } = req.body;

  if (!name || !url) {
    const entries = [...shortcuts.entries()];
    return res
      .status(400)
      .send(renderPage(entries).replace("</form>", '<p class="error">Name and URL are required.</p></form>'));
  }

  let normalized = name.trim().toLowerCase();
  // remove leading "go/" if typed
  if (normalized.startsWith("go/")) normalized = normalized.slice(3);

  if (!normalized || !/^[a-z0-9-]+$/.test(normalized)) {
    const entries = [...shortcuts.entries()];
    return res
      .status(400)
      .send(
        renderPage(entries).replace(
          "</form>",
          '<p class="error">Name must be lowercase alphanumeric with hyphens only.</p></form>'
        )
      );
  }

  if (shortcuts.has(normalized)) {
    const entries = [...shortcuts.entries()];
    return res
      .status(409)
      .send(
        renderPage(entries).replace(
          "</form>",
          `<p class="error">go/${normalized} already exists.</p></form>`
        )
      );
  }

  shortcuts.set(normalized, url);
  res.redirect(303, "/");
});

// GET /:name — redirect to the shortcut URL
app.get("/:name", (req, res) => {
  const name = req.params.name.toLowerCase();
  const target = shortcuts.get(name);

  if (!target) {
    const entries = [...shortcuts.entries()];
    return res
      .status(404)
      .send(
        renderPage(entries).replace(
          "<h1>",
          `<h1>404 — go/${name} not found</h1>`
        )
      );
  }

  res.redirect(301, target);
});

app.listen(PORT, () => {
  console.log(`go/ service running at http://localhost:${PORT}`);
});