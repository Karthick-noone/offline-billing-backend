const express = require("express");
const router = express.Router();
const billListController = require("../../controllers/bills/bill_list.controller");

// GET /api/bill-list
router.get("/fetch-bill-details", billListController.getBills);

module.exports = router;
