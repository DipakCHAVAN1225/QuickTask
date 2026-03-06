const User = require("../models/user.model");
const Payment = require("../models/payment.model");


// create provider profile
async function createProviderProfile(req,res){
  try {
    const userId=req.user.id;
    const {name,skills,experience}=req.body;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }
    const user = await userModule.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }
    user.isProvider=true;
    user.providerProfile={
      name,
      skills,
      experience
    }
    await user.save();
    return res.status(200).json({
      success: true,
      message: "Provider profile created successfully",
      data: user.providerProfile
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message
    });
  }
}

// profile
async function providerProfile(req,res){
  try {
    const userId=req.user.id;

    const user = await User.findById(userId);
    if (!user || !user.isProvider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Provider profile retrieved successfully",
      data: user.providerProfile
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message
    });
  }
}

// update provider profile

async function updateProviderProfile(req,res){
  try {
    const userId=req.user.id;
    const {name,skills,experience}=req.body;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }
    const user = await userModule.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }
    user.providerProfile.name=name || user.providerProfile.name;
    user.providerProfile.skills=skills || user.providerProfile.skills;
    user.providerProfile.experience=experience || user.providerProfile.experience;
    await user.save();
    return res.status(200).json({
      success: true,
      message: "Provider profile updated successfully",
      data: user.providerProfile
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message
    });
  }
}


// provider dashboard
async function providerDashboard(req,res){
  try {
    const userId=req.user.id;
    const user = await User.findById(userId).populate("bookings").lean();
    if (!user || !user.isProvider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found"
      });
    }
    return res.status(200).json({
      success: true,
      message: "Provider dashboard retrieved successfully",
      data: {
        providerProfile: user.providerProfile,
        bookings: user.bookings
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message
      });
  }
}

// provider bookings
async function providerBookings(req,res){
  try {
    const userId=req.user.id;
    const user = await User.findById(userId).populate("bookings").lean();
    if (!user || !user.isProvider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found"
      });
    }
    return res.status(200).json({
      success: true,
      message: "Provider bookings retrieved successfully",
      data: user.bookings
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message
    });
  }
}

// availability status
async function availabilityStatus(req,res){
  try {
    const userId=req.user.id;
    const user = await User.findById(userId);
    if (!user || !user.isProvider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found"
      });
    }
    user.isAvailable=!user.isAvailable;
    await user.save();
    return res.status(200).json({
      success: true,
      message: `Provider is now ${user.isAvailable ? "available" : "unavailable"}`,
      data: {
        isAvailable: user.isAvailable
      }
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
  createProviderProfile,
  providerProfile,
  updateProviderProfile,
  providerDashboard,
  providerBookings,
  availabilityStatus
}