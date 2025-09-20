const BillListModel = require("../../models/bills/bill_list.model");

// Controller to fetch all bills
const getBills = (req, res) => {
  BillListModel.getAllBillsWithItems((err, bills) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json(bills);

    // console.log("Fetched Bills From Database", bills)
  });
};

module.exports = {
  getBills,
};
