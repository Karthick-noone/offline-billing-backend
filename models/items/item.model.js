const db = require("../../database/db");

class Item {
  static fetchAll(callback) {
    db.all(
      `SELECT items.*, categories.category_name, units.short_name as unit_name
       FROM items
       LEFT JOIN categories ON items.category_id = categories.id
       LEFT JOIN units ON items.unit_id = units.id
       ORDER BY items.id DESC`,
      [],
      callback
    );
  }

static create(data, callback) {
  const now = new Date().toISOString();
  const {
    name,
    hsn,
    code,
    category_id,
    unit_id,
    sale_price,
    purchase_price,
    stock,
    min_stock,
    discount, // include discount
  } = data;

  db.run(
    `INSERT INTO items
    (name, hsn, code, category_id, unit_id, sale_price, purchase_price, stock, min_stock, discount, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [name, hsn, code, category_id, unit_id, sale_price, purchase_price, stock, min_stock, discount, now, now],
    function (err) {
      if (err) return callback(err);
      db.get("SELECT * FROM items WHERE id = ?", [this.lastID], callback);
    }
  );
}



  static update(id, data, callback) {
    const now = new Date().toISOString();
    const {
      name,
      hsn,
      code,
      category_id,
      unit_id,
      sale_price,
      purchase_price,
      stock,
      min_stock,
      discount,
    } = data;

    db.run(
      `UPDATE items
     SET name = ?, hsn = ?, code = ?, category_id = ?, unit_id = ?, 
         sale_price = ?, purchase_price = ?, stock = ?, min_stock = ?, discount = ?, updated_at = ?
     WHERE id = ?`,
      [name, hsn, code, category_id, unit_id, sale_price, purchase_price, stock, min_stock, discount, now, id],
      function (err) {
        if (err) return callback(err);

        // Fetch updated item with category_name and unit_name
        db.get(
          `SELECT items.*, 
                categories.category_name, 
                units.full_name AS unit_name
         FROM items
         LEFT JOIN categories ON items.category_id = categories.id
         LEFT JOIN units ON items.unit_id = units.id
         WHERE items.id = ?`,
          [id],
          callback
        );
      }
    );
  }


  static delete(itemId, callback) {
    const query = `DELETE FROM items WHERE id = ?`;
    db.run(query, [itemId], callback);
  }
}

module.exports = Item;
