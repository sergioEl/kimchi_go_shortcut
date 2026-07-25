// src/server.ts
import express from "express";
import crypto from "crypto"; // Node.js built-in for UUIDs
import { store } from "./store";
import { renderPage } from "./view";

const app = express();
const PORT = 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// --- OBSERVABILITY MIDDLEWARE ---
app.use((req, res, next) => {
  // Generate a unique Request ID
  const reqId = crypto.randomUUID();
  
  // Attach it to the response headers for the client
  res.setHeader("X-Request-ID", reqId);
  
  // Track response time
  const start = Date.now();
  
  res.on("finish", () => {
    const ms = Date.now() - start;
    // Log format: [req-id] METHOD /path STATUS - Xms
    console.log(`[${reqId}] ${req.method} ${req.originalUrl} ${res.statusCode} - ${ms}ms`);
  });
  
  next();
});

// --- API Routes ---
app.get("/api/shortcuts", (req, res) => {
  res.json(store.getAll());
});

app.post("/api/shortcuts", (req, res) => {
  const { name, url } = req.body;

  if (!name || !url) {
    return res.status(400).json({ error: "Name and URL are required." });
  }

  // SENSIBLE VALIDATION: Guarantee the URL is actually valid
  try {
    new URL(url); 
  } catch (err) {
    return res.status(400).json({ error: "Invalid URL provided. Must include http:// or https://" });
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
    return res.status(404).send(renderPage(store.getAll()).replace("<h1>", `<h1>404 — go/${name} not found</h1>`));
  }
  
  res.redirect(301, target);
});

// --- GLOBAL ERROR HANDLING ---
// Must be placed after all other routes and middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  const reqId = res.getHeader("X-Request-ID") || "unknown";
  
  // Log the actual stack trace internally with the Request ID
  console.error(`[${reqId}] Unhandled Server Error:`, err);
  
  // Never leak stack traces to the user
  if (req.path.startsWith("/api/")) {
    res.status(500).json({ error: "Internal Server Error", requestId: reqId });
  } else {
    res.status(500).send(`<h1>500 - Internal Server Error</h1><p>Request ID: ${reqId}</p>`);
  }
});

app.listen(PORT, () => {
  console.log(`go/ service running at http://localhost:${PORT}`);
});