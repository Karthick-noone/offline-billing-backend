const express = require("express");
const router = express.Router();
const itemController = require("../../controllers/items/item.controller");

router.get("/fetch-items", itemController.getItems);
router.post("/add-items", itemController.addItem);
router.put("/update-items/:id", itemController.updateItem);
router.delete("/delete-items/:id", itemController.deleteItem);

module.exports = router;
