const BillListModel = require("../../models/bills/bill_list.model");

// Controller to fetch all bills
const getBills = (req, res) => {
  BillListModel.getAllBillsWithItems((err, bills) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json(bills);

    // console.log("Fetched Bills From Database", bills)
  });
};

// Fetch a single bill by ID
const getBillById = (req, res) => {
  const billId = req.query.id; // Get ?id= from query
  if (!billId) return res.status(400).json({ message: "Bill ID is required" });

  BillListModel.getBillWithItemsById(billId, (err, bill) => {
    if (err) return res.status(500).json({ message: err.message });
    if (!bill) return res.status(404).json({ message: "Bill not found" });
    res.json(bill);
  });
};

module.exports = {
  getBills,
  getBillById
};
