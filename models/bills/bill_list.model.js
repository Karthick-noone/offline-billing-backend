const db = require("../../database/db");

// Fetch all bills with items and include category info
const getAllBillsWithItems = (callback) => {
  const billsSql = `SELECT * FROM bills ORDER BY created_at DESC`;

  db.all(billsSql, [], (err, bills) => {
    if (err) return callback(err);
    if (!bills || bills.length === 0) return callback(null, []);

    const billsWithItems = [];
    let processed = 0;

    bills.forEach((bill) => {
      const itemsSql = `
        SELECT bi.*, i.category_id, c.category_name
        FROM bill_items bi
        LEFT JOIN items i ON bi.item_id = i.id
        LEFT JOIN categories c ON i.category_id = c.id
        WHERE bi.bill_id = ?
      `;
      db.all(itemsSql, [bill.id], (err, items) => {
        if (err) return callback(err);

        billsWithItems.push({
          ...bill,
          items: items.map(item => ({
            ...item,
            category_id: item.category_id,
            category_name: item.category_name
          })) || []
        });

        processed++;
        if (processed === bills.length) {
          callback(null, billsWithItems);
        }
      });
    });
  });
};

// Fetch a single bill with items and category info
const getBillWithItemsById = (billId, callback) => {
  const billSql = `SELECT * FROM bills WHERE id = ?`;
  db.get(billSql, [billId], (err, bill) => {
    if (err) return callback(err);
    if (!bill) return callback(null, null);

    const itemsSql = `
      SELECT bi.*, i.category_id, c.category_name
      FROM bill_items bi
      LEFT JOIN items i ON bi.item_id = i.id
      LEFT JOIN categories c ON i.category_id = c.id
      WHERE bi.bill_id = ?
    `;
    db.all(itemsSql, [billId], (err, items) => {
      if (err) return callback(err);

      callback(null, {
        ...bill,
        items: items.map(item => ({
          ...item,
          category_id: item.category_id,
          category_name: item.category_name
        })) || []
      });
    });
  });
};

module.exports = {
  getAllBillsWithItems,
  getBillWithItemsById
};
