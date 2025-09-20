const StoreDetails = require("../../models/store/store_details.model");

// Get all stores
exports.getAllStores = (req, res) => {
  StoreDetails.getAll((err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
};

// Create new store
exports.createStore = (req, res) => {
  console.log("=== Incoming createStore request ===");
  console.log("req.body:", req.body);
  console.log("req.params:", req.params);

  const data = {
    store_name: req.body?.store_name || "",
    store_address: req.body?.store_address || "",
    phone: req.body?.phone || "",
    gstin: req.body?.gstin || "",
  };

  if (!data.store_name) {
    console.log("Error: store_name is missing");
    return res.status(400).json({ message: "Store name is required" });
  }

  StoreDetails.create(data, (err, result) => {
    if (err) {
      console.error("SQLite create error:", err);
      return res.status(500).json({ error: err.message });
    }
    console.log("Store created with ID:", result.id);
    res.json({ message: "Store added successfully", storeId: result.id });
  });
};

// Update store
exports.updateStore = (req, res) => {
  console.log("=== Incoming updateStore request ===");
  console.log("req.body:", req.body);
  console.log("req.params:", req.params);
  console.log("req.file:", req.file);

  const id = req.params.id;
  const data = {
    store_name: req.body?.store_name,
    store_address: req.body?.store_address,
    phone: req.body?.phone,
    gstin: req.body?.gstin,
  };

  StoreDetails.update(id, data, (err, result) => {
    if (err) {
      console.error("SQLite update error:", err);
      return res.status(500).json({ error: err.message });
    }
    console.log("Store updated. Changes:", result.changes);
    res.json({ message: "Store updated successfully" });
  });
};
