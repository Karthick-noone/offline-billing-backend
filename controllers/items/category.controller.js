// backend/controllers/items/category.controller.js
const Category = require("../../models/items/category.model");

exports.fetchCategories = (req, res) => {
  Category.fetchAll((err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
};

exports.fetchCategoriesWithItems  = (req, res) => {
  Category.fetchAllWithItems((err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
};


exports.fetchCategoryById = (req, res) => {
  const { id } = req.params;
  Category.fetchById(id, (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: "Category not found" });
    res.json(row);
  });
};

exports.addCategory = (req, res) => {
  Category.create(req.body, (err, newCategory) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(newCategory);
  });
};

exports.updateCategory = (req, res) => {
  const { id } = req.params;
  Category.update(id, req.body, (err, updatedCategory) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(updatedCategory);
  });
};

exports.deleteCategory = (req, res) => {
  const { id } = req.params;
  Category.delete(id, (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Category deleted successfully" });
  });
};
