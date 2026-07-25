import express from "express";

const app = express();
const PORT = 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// In-memory shortcuts store
const shortcuts = new Map<string, string>();

// Seed with a few examples
shortcuts.set("design-system", "https://figma.com");
shortcuts.set("oncall", "https://pagerduty.com");
shortcuts.set("payroll", "https://workday.com");

// --- HTML template helper ---
// --- HTML template helper ---
function renderPage(shortcuts: [string, string][], message?: string | null): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>go/ — Shortcuts</title>
  <style>
    /* ... Keep your existing CSS ... */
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
    
    /* NEW CSS */
    .toast { background: #d4edda; color: #155724; padding: .75rem; border-radius: 6px; margin-bottom: 1rem; border: 1px solid #c3e6cb; }
    .search-bar { width: 100%; margin-bottom: 1rem; padding: .5rem; border: 1px solid #ccc; border-radius: 6px; }
  </style>
</head>
<body>
  <div class="container">
    <h1>go/ — URL Shortcuts</h1>
    
    ${message ? `<div class="toast">${message}</div>` : ''}

    <div class="card">
      <form method="POST" action="/">
        <input type="text" name="name" placeholder="shortcut name (e.g. jira)" required />
        <input type="url" name="url" placeholder="https://example.com" required />
        <button type="submit">Create</button>
      </form>
      
      ${shortcuts.length > 0 ? `<input type="search" id="search" class="search-bar" placeholder="Filter shortcuts..." />` : ''}

      ${shortcuts.length === 0 
        ? '<p class="empty">No shortcuts yet.</p>' 
        : `<ul id="shortcut-list">${
            shortcuts.map(([name, url]) => 
              `<li><span class="name">go/${name}</span> → <span class="url"><a href="/${name}" target="_blank" rel="noopener noreferrer">${url}</a></span></li>`
            ).join("")
          }</ul>`
      }
    </div>
  </div>

  <script>
    // Filtering logic (from previous step)
    const searchInput = document.getElementById('search');
    const listItems = document.querySelectorAll('#shortcut-list li');
    
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        listItems.forEach(li => {
          const name = li.querySelector('.name').textContent.toLowerCase();
          li.style.display = name.includes(term) ? 'flex' : 'none';
        });
      });
    }

    // NEW: API-driven form submission
    const form = document.querySelector('form');
    const container = document.querySelector('.card');
    
    // Create a dedicated error element
    const errorEl = document.createElement('p');
    errorEl.className = 'error';
    errorEl.style.display = 'none';
    form.insertAdjacentElement('afterend', errorEl);

    form.addEventListener('submit', async (e) => {
      e.preventDefault(); // Stop standard HTML submission
      errorEl.style.display = 'none'; // Clear old errors
      
      const formData = new FormData(form);
      const data = {
        name: formData.get('name'),
        url: formData.get('url')
      };

      try {
        const response = await fetch('/api/shortcuts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok) {
          // Display the clean JSON error from our API
          errorEl.textContent = result.error;
          errorEl.style.display = 'block';
        } else {
          // Success! Reload to see the new shortcut 
          // (We append the success query param we added in the previous step)
          window.location.href = '/?success=true';
        }
      } catch (err) {
        errorEl.textContent = 'A network error occurred.';
        errorEl.style.display = 'block';
      }
    });
  </script>
</body>
</html>`;
}
// --- Routes ---

// --- API Routes ---

// GET /api/shortcuts - Returns all shortcuts as JSON
app.get("/api/shortcuts", (req, res) => {
  const entries = [...shortcuts.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([name, url]) => ({ name, url }));
    
  res.json(entries);
});

// POST /api/shortcuts - Creates a new shortcut via JSON
app.post("/api/shortcuts", (req, res) => {
  const { name, url } = req.body;

  if (!name || !url) {
    return res.status(400).json({ error: "Name and URL are required." });
  }

  let normalized = name.trim().toLowerCase();
  if (normalized.startsWith("go/")) normalized = normalized.slice(3);

  if (!normalized || !/^[a-z0-9-]+$/.test(normalized)) {
    return res.status(400).json({ error: "Name must be lowercase alphanumeric with hyphens only." });
  }

  if (shortcuts.has(normalized)) {
    return res.status(409).json({ error: `go/${normalized} already exists.` });
  }

  shortcuts.set(normalized, url);
  res.status(201).json({ message: "Shortcut created", shortcut: { name: normalized, url } });
});

// GET / — list all shortcuts (HTML page)
app.get("/", (req, res) => {
  // Sort alphabetically by the shortcut name (the first item in the tuple)
  const entries = [...shortcuts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  
  // Check if we just successfully created a shortcut
  const successMessage = req.query.success === 'true' ? 'Shortcut successfully created!' : null;
  
  res.send(renderPage(entries, successMessage));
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