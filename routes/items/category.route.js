// backend/routes/items/category.route.js
const express = require("express");
const router = express.Router();
const categoryController = require("../../controllers/items/category.controller");

// Fetch all categories
router.get("/fetch-categories", categoryController.fetchCategories);

router.get("/fetch-category-items", categoryController.fetchCategoriesWithItems );

// Fetch single category
router.get("/fetch-categories/:id", categoryController.fetchCategoryById);

// Add new category
router.post("/add-categories", categoryController.addCategory);

// Update category
router.put("/update-categories/:id", categoryController.updateCategory);

// Delete category
router.delete("/delete-categories/:id", categoryController.deleteCategory);

module.exports = router;
