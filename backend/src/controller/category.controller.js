const categoryModel = require("../models/serviceCategory.model");

// i want that only provider can add the categories and only admin can delete the categories and update the categories

async function createCategory(req,res){
  try {
    const {name}=req.body;
    const category=new categoryModel({
      name
    });
    await category.save();
    return res.status(200).json({
      success: true,
      message: "Category created successfully",
      data: category
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message
    });
  }
}

async function getCategories(req,res){
  try {
    const categories=await categoryModel.find();
    return res.status(200).json({
      success: true,
      message: "Categories retrieved successfully",
      data: categories
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message
    });
  }
}

async function updateCategory(req,res){
  try {
    const categoryId=req.params.id;
    const {name}=req.body;
    const category=await categoryModel.findById(categoryId);
    if(!category){
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }
    category.name=name || category.name;
    await category.save();
    return res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: category
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message
    });
  }
}

async function deleteCategory(req,res){
  try {
    const categoryId=req.params.id;
    const category=await categoryModel
    .findByIdAndDelete(categoryId);
    if(!category){
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }
    return res.status(200).json({
      success: true,
      message: "Category deleted successfully"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message
    });
  }
}

module.exports={
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory
}
