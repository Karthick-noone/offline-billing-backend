// backend/models/items/category.model.js
const db = require("../../database/db");

class Category {
  static fetchAll(callback) {
    db.all("SELECT * FROM categories ORDER BY id DESC", [], callback);
  }

static fetchAllWithItems(callback) {
  const query = `
    SELECT 
      c.id AS category_id,
      c.category_name,
      c.created_at AS category_created_at,
      c.updated_at AS category_updated_at,
      i.id AS item_id,
      i.name AS item_name,
      i.code AS item_code,
      i.hsn AS item_hsn,
      i.sale_price,
      i.purchase_price,
      i.stock,
      i.min_stock,
      i.discount
    FROM categories c
    LEFT JOIN items i ON i.category_id = c.id
    ORDER BY c.id DESC, i.id DESC
  `;

  db.all(query, [], (err, rows) => {
    if (err) return callback(err);

    // Group items by category
    const categories = [];
    const categoryMap = {};

    rows.forEach(row => {
      if (!categoryMap[row.category_id]) {
        categoryMap[row.category_id] = {
          id: row.category_id,
          category_name: row.category_name,
          created_at: row.category_created_at,
          updated_at: row.category_updated_at,
          items: []
        };
        categories.push(categoryMap[row.category_id]);
      }

      if (row.item_id) {
        categoryMap[row.category_id].items.push({
          id: row.item_id,
          name: row.item_name,
          code: row.item_code,
          hsn: row.item_hsn,
          sale_price: row.sale_price,
          purchase_price: row.purchase_price,
          stock: row.stock,
          min_stock: row.min_stock,
          discount: row.discount
        });
      }
    });

    callback(null, categories);
  });
}


  static fetchById(id, callback) {
    db.get("SELECT * FROM categories WHERE id = ?", [id], callback);
  }

  static create(data, callback) {
    const now = new Date().toISOString();
    const { category_name } = data;
    db.run(
      "INSERT INTO categories (category_name, created_at, updated_at) VALUES (?, ?, ?)",
      [category_name, now, now],
      function(err) {
        if (err) return callback(err);
        Category.fetchById(this.lastID, callback);
      }
    );
  }

  static update(id, data, callback) {
    const now = new Date().toISOString();
    const { category_name } = data;
    db.run(
      "UPDATE categories SET category_name = ?, updated_at = ? WHERE id = ?",
      [category_name, now, id],
      function(err) {
        if (err) return callback(err);
        Category.fetchById(id, callback);
      }
    );
  }

  static delete(id, callback) {
    db.run("DELETE FROM categories WHERE id = ?", [id], callback);
  }
}

module.exports = Category;
