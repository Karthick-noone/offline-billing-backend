const Item = require("../../models/items/item.model");

exports.getItems = (req, res) => {
  Item.fetchAll((err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
};

exports.addItem = (req, res) => {
  console.log("📥 Add Item Payload received:", req.body); // <-- log payload

  Item.create(req.body, (err, newItem) => {
    if (err) {
      console.error("❌ Error creating item:", err);
      return res.status(500).json({ error: err.message });
    }
    console.log("✅ Item created successfully:", newItem); // <-- log created item
    res.json(newItem);
  });
};


exports.updateItem = (req, res) => {
  const itemId = req.params.id;
  Item.update(itemId, req.body, (err, updatedItem) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(updatedItem);
  });
};

exports.deleteItem = (req, res) => {
  const itemId = req.params.id;
  Item.delete(itemId, (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Item deleted successfully" });
  });
};