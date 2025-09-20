const db = require("../../database/db"); // your SQLite connection

class StoreDetails {
  // Fetch all store details
  static getAll(callback) {
    const sql = "SELECT * FROM store_details ORDER BY id DESC";
    db.all(sql, [], (err, rows) => {
      callback(err, rows);
    });
  }


  // Add new store
  static create(data, callback) {
    const sql = `
      INSERT INTO store_details (store_name, store_address, phone, gstin)
      VALUES (?, ?, ?, ?)
    `;
    db.run(
      sql,
      [data.store_name, data.store_address, data.phone, data.gstin || null],
      function (err) {
        callback(err, { id: this.lastID });
      }
    );
  }

  // Update store by id
  static update(id, data, callback) {
    const sql = `
      UPDATE store_details 
      SET store_name = ?, store_address = ?, phone = ?, gstin = ?
      WHERE id = ?
    `;
    db.run(
      sql,
      [data.store_name, data.store_address, data.phone, data.gstin || null, id],
      function (err) {
        callback(err, { changes: this.changes });
      }
    );
  }
}

module.exports = StoreDetails;
