const express = require("express");
const router = express.Router();
const unitController = require("../../controllers/items/unit.controller.js");

router.get("/fetch-units", unitController.getUnits);
router.post("/add-units", unitController.addUnit);
router.put("/update-units/:id", unitController.updateUnit);
router.delete("/delete-units/:id", unitController.deleteUnit);

module.exports = router;
