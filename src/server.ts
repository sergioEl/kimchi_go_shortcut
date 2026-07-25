// src/server.ts
import express from "express";
import { store } from "./store";
import { renderPage } from "./view";

const app = express();
const PORT = 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json()); // For our new API

// --- API Routes ---
app.get("/api/shortcuts", (req, res) => {
  res.json(store.getAll());
});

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

  if (store.has(normalized)) {
    return res.status(409).json({ error: `go/${normalized} already exists.` });
  }

  store.set(normalized, url);
  res.status(201).json({ message: "Shortcut created", shortcut: { name: normalized, url } });
});

// --- Web Routes ---
app.get("/", (req, res) => {
  const successMessage = req.query.success === 'true' ? 'Shortcut successfully created!' : null;
  res.send(renderPage(store.getAll(), successMessage));
});

app.get("/:name", (req, res) => {
  const name = req.params.name.toLowerCase();
  const target = store.get(name);

  if (!target) {
    // Basic 404 handling. In production, you'd want a proper 404 HTML template
    return res.status(404).send(renderPage(store.getAll()).replace("<h1>", `<h1>404 — go/${name} not found</h1>`));
  }
  
  res.redirect(301, target);
});

app.listen(PORT, () => {
  console.log(`go/ service running at http://localhost:${PORT}`);
});