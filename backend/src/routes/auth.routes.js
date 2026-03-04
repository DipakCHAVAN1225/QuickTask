const express=require('express');

const authController=require("../controller/auth.controller")
const authMiddleware=require("../middleware/Auth.middleware")
const router=express.Router();



// Register 
router.post("/register", authController.registerUser);
// Login
router.post("/login", authController.loginUser);
// logout
router.post("/logout", authMiddleware,authController.logoutUser);
// profile
router.get("/profile", authMiddleware, authController.getUserProfile);
// update profile
router.put("/update-profile", authMiddleware, authController.updateUserProfile);
// change password
router.put("/change-password", authMiddleware, authController.changePassword);
// forgot password
router.post("/forgot-password", authController.forgotPassword);
module.exports=router;