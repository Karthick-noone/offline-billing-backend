const express = require("express");
const router = express.Router();
const billController = require("../../controllers/bills/bill.controller");

// POST /api/bills/save
router.post("/save-bill", billController.saveBill);

module.exports = router;
