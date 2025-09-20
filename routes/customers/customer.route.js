const express = require("express");
const router = express.Router();
const CustomerController = require("../../controllers/customers/customer.controller");

// Fetch all customers
router.get("/fetch-customers", CustomerController.getCustomers);

// Fetch bills of a specific customer by mobile number
router.get("/fetch-customers/:mobile/bills", CustomerController.getCustomerBills);

module.exports = router;
