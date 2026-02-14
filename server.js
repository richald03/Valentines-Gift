import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import session from "express-session";

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(express.json({ limit: "50mb" }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || "valentine-secret",
    resave: false,
    saveUninitialized: true,
  })
);

app.use(express.static(path.join(__dirname, "public")));

// helpers
function requireName(req, res, next) {
  if (!req.session.valentine?.name) return res.redirect("/");
  next();
}
function requireFlowers(req, res, next) {
  if (!req.session.valentine?.flowers?.length) return res.redirect("/flowers");
  next();
}
function requirePhoto(req, res, next) {
  if (!req.session.valentine?.photoDataUrl) return res.redirect("/photo");
  next();
}

// ROUTES (pages)
app.get("/", (req, res) => res.sendFile(path.join(__dirname, "public/pages/name.html")));

app.get("/flowers", requireName, (req, res) =>
  res.sendFile(path.join(__dirname, "public/pages/flowers.html"))
);

app.get("/photo", requireName, requireFlowers, (req, res) =>
  res.sendFile(path.join(__dirname, "public/pages/photo.html"))
);

app.get("/result", requireName, requireFlowers, requirePhoto, (req, res) =>
  res.sendFile(path.join(__dirname, "public/pages/result.html"))
);

// API endpoints to save step data
app.post("/api/name", (req, res) => {
  const name = (req.body.name || "").trim();
  if (!name) return res.status(400).json({ error: "Name required" });

  req.session.valentine = req.session.valentine || {};
  req.session.valentine.name = name;
  res.json({ ok: true });
});

app.post("/api/flowers", (req, res) => {
  const flowers = req.body.flowers;
  if (!Array.isArray(flowers) || flowers.length < 3)
    return res.status(400).json({ error: "Pick at least 3 flowers" });

  req.session.valentine = req.session.valentine || {};
  req.session.valentine.flowers = flowers;
  res.json({ ok: true });
});

app.post("/api/photo", (req, res) => {
  const photoDataUrl = req.body.photoDataUrl;
  if (!photoDataUrl?.startsWith("data:image/"))
    return res.status(400).json({ error: "Photo required" });

  req.session.valentine = req.session.valentine || {};
  req.session.valentine.photoDataUrl = photoDataUrl;
  res.json({ ok: true });
});

// provide saved data to result page
app.get("/api/state", (req, res) => {
  res.json(req.session.valentine || {});
});

// reset (optional)
app.post("/api/reset", (req, res) => {
  req.session.valentine = {};
  res.json({ ok: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Running on http://localhost:${PORT}`));