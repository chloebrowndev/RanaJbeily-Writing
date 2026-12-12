const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3001;
const DB_PATH = path.join(__dirname, "..", "db.json");
const SEED_DATA = {
  articles: [
    {
      id: "001",
      title: "Whispers of Quiet Mornings",
      article_type: "Reflection",
      date_published: "2026-11-18",
      image: "assets/art-001.svg",
      excerpt: "Why starting the day slowly with a warm cup and no rush helps me hear my own thoughts clearly.",
      content: "I used to think a good morning meant checking messages right away and planning every single minute. Lately, I have been trying something much simpler: sitting quietly for ten minutes before looking at a screen.\n\nYou do not need big life changes to feel a small shift in mood. Sometimes just noticing the light coming through the window and taking a slow breath is enough to start gently.",
      likes: [{ full_name: "Nour Haddad", created_at: "2026-11-19" }],
      comments: [{ id: "c-101", full_name: "Maya Khoury", text: "So simple and true. I really like how easy this is to read.", created_at: "2026-11-20" }]
    }
  ]
};

app.use(cors());
app.use(express.json({ limit: "8mb" }));

function readDb() {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(SEED_DATA, null, 2));
  }
  return JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

app.get("/api/db", (_req, res) => {
  res.json(readDb());
});

app.post("/api/reset", (_req, res) => {
  writeDb(SEED_DATA);
  res.json(SEED_DATA);
});

app.post("/api/articles", (req, res) => {
  const db = readDb();
  const article = {
    id: String(req.body.id || Date.now()),
    title: req.body.title,
    article_type: req.body.article_type,
    date_published: req.body.date_published,
    image: req.body.image,
    excerpt: req.body.excerpt,
    content: req.body.content,
    likes: Array.isArray(req.body.likes) ? req.body.likes : [],
    comments: Array.isArray(req.body.comments) ? req.body.comments : []
  };
  db.articles.unshift(article);
  writeDb(db);
  res.status(201).json(article);
});

app.put("/api/articles/:id", (req, res) => {
  const db = readDb();
  const art = db.articles.find((a) => String(a.id) === String(req.params.id));
  if (!art) return res.status(404).json({ error: "Not found" });
  Object.assign(art, {
    title: req.body.title ?? art.title,
    article_type: req.body.article_type ?? art.article_type,
    date_published: req.body.date_published ?? art.date_published,
    image: req.body.image ?? art.image,
    excerpt: req.body.excerpt ?? art.excerpt,
    content: req.body.content ?? art.content
  });
  writeDb(db);
  res.json(art);
});

app.delete("/api/articles/:id", (req, res) => {
  const db = readDb();
  db.articles = db.articles.filter((a) => String(a.id) !== String(req.params.id));
  writeDb(db);
  res.json({ ok: true });
});

app.post("/api/articles/:id/likes", (req, res) => {
  const full_name = String(req.body.full_name || "").trim();
  if (!full_name) return res.status(400).json({ error: "Full name required" });
  const db = readDb();
  const art = db.articles.find((a) => String(a.id) === String(req.params.id));
  if (!art) return res.status(404).json({ error: "Not found" });
  art.likes.push({ full_name, created_at: new Date().toISOString().slice(0, 10) });
  writeDb(db);
  res.status(201).json(art);
});

app.delete("/api/articles/:id/likes/:index", (req, res) => {
  const db = readDb();
  const art = db.articles.find((a) => String(a.id) === String(req.params.id));
  if (!art) return res.status(404).json({ error: "Not found" });
  art.likes.splice(Number(req.params.index), 1);
  writeDb(db);
  res.json(art);
});

app.post("/api/articles/:id/comments", (req, res) => {
  const full_name = String(req.body.full_name || "").trim();
  const text = String(req.body.text || "").trim();
  if (!full_name || !text) return res.status(400).json({ error: "Full name and comment required" });
  const db = readDb();
  const art = db.articles.find((a) => String(a.id) === String(req.params.id));
  if (!art) return res.status(404).json({ error: "Not found" });
  art.comments.push({
    id: "c-" + Date.now(),
    full_name,
    text,
    created_at: new Date().toISOString().slice(0, 10)
  });
  writeDb(db);
  res.status(201).json(art);
});

app.delete("/api/articles/:id/comments/:commentId", (req, res) => {
  const db = readDb();
  const art = db.articles.find((a) => String(a.id) === String(req.params.id));
  if (!art) return res.status(404).json({ error: "Not found" });
  art.comments = art.comments.filter((c) => String(c.id) !== String(req.params.commentId));
  writeDb(db);
  res.json(art);
});

app.listen(PORT, () => {
  console.log(`Rana Jbeily Blog backend listening on http://localhost:${PORT}`);
});