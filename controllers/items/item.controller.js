const Item = require("../../models/items/item.model");

exports.getItems = (req, res) => {
  Item.fetchAll((err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
};

exports.addItem = (req, res) => {
  Item.create(req.body, (err, newItem) => {
    if (err) return res.status(500).json({ error: err.message });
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