const db = require("../../database/db"); // sqlite3 connection

// Fetch all bills with their items
const getAllBillsWithItems = (callback) => {
  // First, fetch all bills
  const billsSql = `SELECT * FROM bills ORDER BY created_at DESC`;

  db.all(billsSql, [], (err, bills) => {
    if (err) return callback(err);

    if (!bills || bills.length === 0) return callback(null, []);

    // For each bill, fetch its items
    const billsWithItems = [];
    let processed = 0;

    bills.forEach((bill) => {
      const itemsSql = `SELECT * FROM bill_items WHERE bill_id = ?`;
      db.all(itemsSql, [bill.id], (err, items) => {
        if (err) return callback(err);

        billsWithItems.push({
          ...bill,
          items: items || [],
        });

        processed++;
        if (processed === bills.length) {
          // All bills processed
          callback(null, billsWithItems);
        }
      });
    });
  });
};

module.exports = {
  getAllBillsWithItems,
};
