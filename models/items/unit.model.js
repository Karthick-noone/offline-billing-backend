const db = require("../../database/db");

// Create table if not exists with created_at & updated_at
db.run(`CREATE TABLE IF NOT EXISTS units (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
)`);

const Unit = {
  getAll: (callback) => {
    db.all("SELECT * FROM units ORDER BY id DESC", [], callback);
  },

  create: (full_name, short_name, callback) => {
    const timestamp = new Date().toISOString();
    db.run(
      "INSERT INTO units (full_name, short_name, created_at, updated_at) VALUES (?, ?, ?, ?)",
      [full_name, short_name, timestamp, timestamp],
      function (err) {
        callback(err, { id: this.lastID, full_name, short_name, created_at: timestamp, updated_at: timestamp });
      }
    );
  },

  update: (id, full_name, short_name, callback) => {
    const timestamp = new Date().toISOString();
    db.run(
      "UPDATE units SET full_name=?, short_name=?, updated_at=? WHERE id=?",
      [full_name, short_name, timestamp, id],
      function (err) {
        callback(err, { id, full_name, short_name, updated_at: timestamp });
      }
    );
  },

  delete: (id, callback) => {
    db.run("DELETE FROM units WHERE id=?", [id], function (err) {
      callback(err);
    });
  },
};

module.exports = Unit;
