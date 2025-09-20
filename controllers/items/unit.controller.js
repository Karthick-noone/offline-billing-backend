const Unit = require("../../models/items/unit.model");

exports.getUnits = (req, res) => {
  Unit.getAll((err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
};

exports.addUnit = (req, res) => {
  console.log("Add unit request body:", req.body); // log incoming payload
  const { full_name, short_name } = req.body;

  if (!full_name || !short_name) {
    console.log("Missing fields:", { full_name, short_name });
    return res.status(400).json({ error: "Missing fields" });
  }

  Unit.create(full_name, short_name, (err, unit) => {
    if (err) {
      console.error("Error creating unit:", err);
      return res.status(500).json({ error: err.message });
    }
    console.log("Unit created successfully:", unit);
    res.status(201).json(unit);
  });
};


exports.updateUnit = (req, res) => {
  const { id } = req.params;
  const { full_name, short_name } = req.body;

  Unit.update(id, full_name, short_name, (err, unit) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(unit);
  });
};

exports.deleteUnit = (req, res) => {
  const { id } = req.params;
  Unit.delete(id, (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
};
