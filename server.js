const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const bodyParser = require("body-parser");

const app = express();
const db = new sqlite3.Database("./database.sqlite");

// Middleware
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));

// Create issues table if not exists
db.run(`
  CREATE TABLE IF NOT EXISTS issues (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    description TEXT,
    priority TEXT,
    status TEXT DEFAULT 'Open',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Get all issues
app.get("/api/issues", (req, res) => {
  db.all("SELECT * FROM issues ORDER BY created_at DESC", [], (err, rows) => {
    if (err) return res.status(500).send(err);
    res.json(rows);
  });
});

// Add new issue
app.post("/api/issues", (req, res) => {
  const { title, description, priority } = req.body;
  db.run(
    "INSERT INTO issues (title, description, priority) VALUES (?, ?, ?)",
    [title, description, priority],
    function (err) {
      if (err) return res.status(500).send(err);
      res.json({ id: this.lastID, title, description, priority, status: "Open" });
    }
  );
});

// Update issue status
app.put("/api/issues/:id", (req, res) => {
  const { id } = req.params;
  db.run("UPDATE issues SET status = 'Resolved' WHERE id = ?", [id], function (err) {
    if (err) return res.status(500).send(err);
    res.json({ updated: this.changes });
  });
});

// Start server
const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
