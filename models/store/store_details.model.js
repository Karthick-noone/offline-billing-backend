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

   static getById(id, callback) {
    const sql = "SELECT * FROM admin WHERE id = ?";
    db.get(sql, [id], (err, row) => {
      callback(err, row);
    });
  }


  // Update password by id
  static updatePassword(id, newPassword, callback) {
    const sql = `
      UPDATE admin 
      SET password = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `;
    db.run(sql, [newPassword, id], function (err) {
      callback(err, { changes: this.changes });
    });
  }

  static login(password, callback) {
    if (!password) return callback(null, null); // no password provided

    const sql = "SELECT * FROM admin WHERE password = ?";
    db.all(sql, [password], (err, rows) => {
      if (err) return callback(err);

      if (rows.length > 0) {
        // Return first matched user
        const user = rows[0];
        callback(null, { username: user.username, role: user.role });
      } else {
        callback(null, null); // password not found
      }
    });
  }

}

module.exports = StoreDetails;
