const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs");

// Path to log file in main.js
const logPath = path.join(process.resourcesPath, "build-log.txt");

function writeLog(message) {
  const timestamp = new Date().toISOString();
  fs.appendFileSync(logPath, `[${timestamp}] ${message}\n`);
}

// DB path
const dbPath = process.env.NODE_ENV === "production"
  ? path.join(process.resourcesPath, "backend", "database", "billing.db")
  : path.join(__dirname, "database", "billing.db");

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error(" DB Error:", err.message);
    writeLog("DB Error: " + err.message);
  } else {
    console.log(" Connected to SQLite:", dbPath);
    writeLog("Connected to SQLite: " + dbPath);
  }
});


// Create table if it doesn't exist, with created_at & updated_at
db.run(`CREATE TABLE IF NOT EXISTS units (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
)`);

// Optional: If table exists but missing columns, add them safely
db.run("ALTER TABLE units ADD COLUMN created_at TEXT", (err) => {
  if (err && !err.message.includes("duplicate column")) {
    console.error("Error adding created_at column:", err.message);
  }
});
db.run("ALTER TABLE units ADD COLUMN updated_at TEXT", (err) => {
  if (err && !err.message.includes("duplicate column")) {
    console.error("Error adding updated_at column:", err.message);
  }
});

db.run(`CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category_name TEXT NOT NULL, 
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
)`);

// Items table
db.run(`CREATE TABLE IF NOT EXISTS items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  hsn TEXT,
  code TEXT,
  category_id INTEGER,
  unit_id INTEGER,
  sale_price REAL,
  purchase_price REAL,
  stock INTEGER DEFAULT 0,
  min_stock INTEGER DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(category_id) REFERENCES categories(id),
  FOREIGN KEY(unit_id) REFERENCES units(id)
)`);


// Optional: if items table already exists and you want to add discount safely
db.run("ALTER TABLE items ADD COLUMN discount REAL DEFAULT 0", (err) => {
  if (err && !err.message.includes("duplicate column")) {
    console.error("Error adding discount column:", err.message);
  }
});


//billing table

// Bills table
db.run(`CREATE TABLE IF NOT EXISTS bills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  payment_mode TEXT NOT NULL,
  customer_name TEXT,
  customer_mobile TEXT,
  gst_included INTEGER DEFAULT 0,
  total_items INTEGER DEFAULT 0,
  subtotal REAL DEFAULT 0,
  total_discount REAL DEFAULT 0,
  extra_discount REAL DEFAULT 0,
  net_amount REAL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
)`);

// Bill items table-details
db.run(`CREATE TABLE IF NOT EXISTS bill_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  bill_id INTEGER NOT NULL,
  item_id INTEGER,
  code TEXT,
  name TEXT NOT NULL,
  qty INTEGER NOT NULL,
  unit TEXT,
  rate REAL NOT NULL,
  discount REAL DEFAULT 0,
  total REAL NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(bill_id) REFERENCES bills(id),
  FOREIGN KEY(item_id) REFERENCES items(id)
)`);



// Optional: Add indexes for faster queries
db.run(`CREATE INDEX IF NOT EXISTS idx_bill_items_bill_id ON bill_items(bill_id)`);
db.run(`CREATE INDEX IF NOT EXISTS idx_items_category_id ON items(category_id)`);
db.run(`CREATE INDEX IF NOT EXISTS idx_items_unit_id ON items(unit_id)`);



db.run(`
CREATE TABLE IF NOT EXISTS store_details (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    store_name TEXT NOT NULL,
    store_address TEXT,
    phone TEXT,
    gstin TEXT,
    logo TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)`);

// 1. Create table
db.run(`CREATE TABLE IF NOT EXISTS admin (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password TEXT DEFAULT NULL,
    role TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`, (err) => {
    if (err) {
        console.error("Error creating admin table:", err.message);
    } else {
        // console.log("Admin table ready");

        // 2. Insert default rows
        db.run(`INSERT OR IGNORE INTO admin (id, username, password, role)
        VALUES (1, 'Seasense', 'Seasense@12345', 'management')`);

        db.run(`INSERT OR IGNORE INTO admin (id, username, password, role)
        VALUES (2, 'admin', 'admin', 'admin')`);

        // 3. Fetch and log all rows
        db.all(`SELECT * FROM admin`, [], (err, rows) => {
            if (err) {
                console.error("Error fetching admin rows:", err.message);
            } else {
                // console.log("Admin table data:");
                // console.table(rows); // nice console table
            }
        });
    }
});


module.exports = db;
