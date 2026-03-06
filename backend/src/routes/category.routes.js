const express=require("express");

const router=express.Router();

const categoryController=require("../controller/category.controller");

// create category
router.post("/create",categoryController.createCategory);

// get categories
router.get("/",categoryController.getCategories);

// update category
router.put("/update/:id",categoryController.updateCategory);

// delete category
router.delete("/delete/:id",categoryController.deleteCategory);

module.exports=router;
