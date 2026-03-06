const userModule = require("../models/user.model");
const mongoose=require("mongoose")

// get user by id
async function getUserById(req, res) {
    try {
        const userId = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }
        const user = await userModule.findById(userId).select("-password").lean();
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        return res.status(200).json({
            success: true,
            data: user
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server Error",
            error: error.message
        });
    }
}

// my bookings
async function bookings(req,res){
  try {
    const userId=req.user.id;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }
    const user = await userModule.findById(userId).select("bookings").lean();
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }
    return res.status(200).json({
      success: true,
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

// update user profile
async function updateUserProfile(req, res) {
  try {
    const userId = req.user.id;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }
    const { name, email } = req.body;
    const user = await userModule.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }
    user.name = name || user.name;
    user.email = email || user.email;
    await user.save();
    return res.status(200).json({
      success: true,
      message: "User profile updated successfully"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message
    });
  }
}

// user can add review fora provider
async function addReview(req,res){
  try {
    const userId=req.user.id;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }
    const { providerId, rating, comment } = req.body;
    const user = await userModule.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }
    user.reviews.push({
      provider: providerId,
      rating,
      comment
    });
    await user.save();
    return res.status(200).json({
      success: true,
      message: "Review added successfully"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message
    });
  }
}

// delete user account
async function deleteUserAccount(req,res){
  try {
    const userId=req.user.id;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }
    const user = await userModule.findByIdAndDelete(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }
    return res.status(200).json({
      success: true,
      message: "User account deleted successfully"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message
    });
  }
}

module.exports = {
    getUserById,
    bookings,
    updateUserProfile,
    addReview,
    deleteUserAccount

}