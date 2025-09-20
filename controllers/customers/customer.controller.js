const CustomerModel = require("../../models/customers/customer.model");

// GET /api/fetch-customers
const getCustomers = async (req, res) => {
  try {
    const customers = await CustomerModel.fetchCustomers();
    res.json(customers);
  } catch (err) {
    console.error("Error fetching customers:", err);
    res.status(500).json({ error: "Failed to fetch customers" });
  }
};

// GET /api/fetch-customers/:mobile/bills
const getCustomerBills = async (req, res) => {
  const { mobile } = req.params;
  try {
    const bills = await CustomerModel.fetchCustomerBills(mobile);
    res.json(bills);
  } catch (err) {
    console.error("Error fetching customer bills:", err);
    res.status(500).json({ error: "Failed to fetch customer bills" });
  }
};

module.exports = {
  getCustomers,
  getCustomerBills,
};
