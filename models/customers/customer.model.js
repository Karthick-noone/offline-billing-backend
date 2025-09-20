const db = require("../../database/db"); // your sqlite database connection

// Fetch all unique customers with aggregated info
const fetchCustomers = () => {
  return new Promise((resolve, reject) => {
    const query = `
      SELECT 
        customer_name AS name,
        customer_mobile AS mobile,
        COUNT(id) AS bills,
        SUM(net_amount) AS totalPurchase,
        MAX(created_at) AS lastPurchase
      FROM bills
      GROUP BY customer_name, customer_mobile
      ORDER BY lastPurchase DESC
    `;
    db.all(query, [], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

// Fetch bills for a given customer
const fetchCustomerBills = (mobile) => {
  return new Promise((resolve, reject) => {
    const query = `
      SELECT id, payment_mode, customer_name, customer_mobile, total_items, subtotal, total_discount, extra_discount, net_amount, created_at
      FROM bills
      WHERE customer_mobile = ?
      ORDER BY created_at DESC
    `;
    db.all(query, [mobile], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

module.exports = {
  fetchCustomers,
  fetchCustomerBills,
};
