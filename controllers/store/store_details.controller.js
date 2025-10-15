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
  const data = {
    store_name: req.body?.store_name || "",
    store_address: req.body?.store_address || "",
    phone: req.body?.phone || "",
    gstin: req.body?.gstin || "",
  };

  if (!data.store_name) {
    // console.log("Error: store_name is missing");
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



exports.updatePassword = (req, res) => {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
        return res.json({ success: false, message: "All fields are required" });
    }

    // Check if oldPassword exists anywhere in admin table
    StoreDetails.login(oldPassword, (err, user) => {
        if (err) return res.json({ success: false, message: err.message });
        if (!user) return res.json({ success: false, message: "Old password does not exist" });

        // Update password for admin with id = 2
        const adminIdToUpdate = 2;
        StoreDetails.updatePassword(adminIdToUpdate, newPassword, (err) => {
            if (err) return res.json({ success: false, message: err.message });
            res.json({ success: true, message: "Password updated successfully for admin id 2" });
        });
    });
};



exports.login = (req, res) => {
  const { password } = req.body;

  if (!password) return res.status(400).json({ success: false, message: "Password required" });

  StoreDetails.login(password, (err, user) => {
    if (err) return res.status(500).json({ success: false, message: err.message });

    if (user) {
      res.json({ success: true, user }); // return username and role
    } else {
      res.json({ success: false, message: "Incorrect password" });
    }
  });
};