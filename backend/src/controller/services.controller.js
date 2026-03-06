const serviceModel = require("../models/service.model");

// i want that only provider can add the services and only admin can delete the services and update the services

async function createService(req,res){
  try {
    const providerId=req.user.id;
    const {title,description,categoryId,price}=req.body;
    const service=new serviceModel({
      provider: providerId,
      title,
      description,
      category: categoryId,
      price
    });
    await service.save();
    return res.status(200).json({
      success: true,
      message: "Service created successfully",
      data: service
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message
    });
  }
}

async function getServices(req,res){
  try {
    const services=await serviceModel.find().populate("provider").populate("category");
    return res.status(200).json({
      success: true,
      message: "Services retrieved successfully",
      data: services
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message
    });
  }
}

async function updateService(req,res){
  try {
    const serviceId=req.params.id;
    const {title,description,categoryId,price}=req.body;
    const service=await serviceModel.findById(serviceId);
    if(!service){
      return res.status(404).json({
        success: false,
        message: "Service not found"
      });
    }
    service.title=title || service.title;
    service.description=description || service.description;
    service.category=categoryId || service.category;
    service.price=price || service.price;
    await service.save();
    return res.status(200).json({
      success: true,
      message: "Service updated successfully",
      data: service
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message
    });
  }
}

async function deleteService(req,res){
  try {
    const serviceId=req.params.id;
    const service=await serviceModel.findById(serviceId);
    if(!service){
      return res.status(404).json({
        success: false,
        message: "Service not found"
      });
    }
    await service.remove();
    return res.status(200).json({
      success: true,
      message: "Service deleted successfully"
    });
  }
    catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message
    });
  }
}

module.exports={
  createService,
  getServices,
  updateService,
  deleteService
}