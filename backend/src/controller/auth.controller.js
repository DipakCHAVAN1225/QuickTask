// this is auth controller filter:

const userModule = require("../models/user.model");
const generateToken = require("../utils/generateToken");
const mongoose = require('mongoose');
const crypto = require("crypto");
const generateResetToken = require("../utils/generateResetToken");
const sendEmail = require("../utils/sendEMails");

// register api
async function registerUser(req, res) {
  try {
    const {
      name,
      email,
      password,
      phone,
      role,
      profileImage,
      address,
      city,
      state,
      pincode,
      servicesOffered,
      experience,
      description,
    } = req.body;

    // Basic validation
    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    // Check if user already exists
    const existingUser = await userModule.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists with this email",
      });
    }

    // Create user object
    const newUser = new userModule({
      name,
      email,
      password,
      phone,
      role,
      profileImage,
      address,
      city,
      state,
      pincode,
      servicesOffered,
      experience,
      description,
    });

    const token = generateToken(newUser);

    // Set token in HTTP-only cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // Use secure cookies in production
      sameSite: "strict",
      maxAge: 3600000, // 1 hour
    });
    
    // Save user
    await newUser.save();

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
}

// login api
async function loginUser(req, res) {
  try {
    const { email, password } = req.body;
    const user = await userModule.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const token = generateToken(user);

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 3600000,
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
}

// logout api
async function logoutUser(req, res) {
  try{
    res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });
  res.status(200).json({
    success: true,
    message: "Logout successful",
  });
  }
  catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
}
}

async function getUserProfile(req, res) {
  try {

    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }

    const user = await userModule
      .findById(userId)
      .select("-password")
      .lean();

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
    const user = await userModule.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }
    const {
      name,
      phone,
      profileImage,
      address,
      city,
      state,
      pincode,
      servicesOffered,
      experience,
      description,
    } = req.body;
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (profileImage) user.profileImage = profileImage;
    if (address) user.address = address;
    if (city) user.city = city;
    if (state) user.state = state;
    if (pincode) user.pincode = pincode;
    if (servicesOffered) user.servicesOffered = servicesOffered;
    if (experience) user.experience = experience;
    if (description) user.description = description;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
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

// change password
async function changePassword(req, res) {
  try {
    const userId = req.user.id;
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
    const { currentPassword, newPassword } = req.body;
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect"
      });
    }
    user.password = newPassword;
    await user.save();
    return res.status(200).json({
      success: true,
      message: "Password changed successfully"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message
    });
}
}

// forgot password


async function forgotPassword(req, res) {
//   try {

//     const { email } = req.body;

//     if (!email) {
//       return res.status(400).json({
//         success: false,
//         message: "Email is required"
//       });
//     }

//     const user = await userModule.findOne({ email });

//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: "User not found with this email"
//       });
//     }

//     // Generate reset token
//     const { resetToken, hashedToken } = generateResetToken();

//     // Save hashed token in database
//     user.resetPasswordToken = hashedToken;
//     user.resetPasswordExpire = Date.now() + 15 * 60 * 1000; // 15 minutes

//     await user.save({ validateBeforeSave: false });

//     // Create reset URL
//     // const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
//     const resetUrl = `http://localhost:3000/api/auth/forgot-password/${resetToken}`;

//     const message = `
// Password Reset Request

// Click the link below to reset your password:

// ${resetUrl}

// This link will expire in 15 minutes.
// `;
// console.log("Reset Token:", resetToken);

//     await sendEmail({
//       email: user.email,
//       subject: "Password Reset",
//       message
//     });

//     return res.status(200).json({
//       success: true,
//       message: "Password reset link sent to email"
//     });

//   } catch (error) {

//     console.error(error);

//     return res.status(500).json({
//       success: false,
//       message: "Server Error",
//       error: error.message
//     });

//   }
}

// reset password this will create in future when user click on reset password link in email and then we will verify the token and allow user to reset password

async function resetPassword(req, res){

}

// verify email api this will create in future when user click on verify email link in email and then we will verify the token and allow user to verify email
async function verifyEmail(req, res){

}

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  getUserProfile,
  updateUserProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  verifyEmail
};
