const express = require("express");
const router = express.Router();
const storeController = require("../../controllers/store/store_details.controller");

// Get all stores
router.get("/fetch-store-details", storeController.getAllStores);


// Create new store
router.post("/add-store-details", storeController.createStore);

// Update store by id
router.put("/update-store-details/:id", storeController.updateStore);

router.post("/update-password", storeController.updatePassword);


router.post("/login", storeController.login);

module.exports = router;
