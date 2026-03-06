const express=require("express")
const authMiddleware=require("../middleware/Auth.middleware")
const userController=require("../controller/user.controller")

const router=express.Router()


// get user by id

router.get("/:id",authMiddleware,userController.getUserById)
router.get("/bookings/me",authMiddleware,userController.bookings)
router.put("/update-profile",authMiddleware,userController.updateUserProfile)
router.delete("/delete-account",authMiddleware,userController.deleteUserAccount)
router.post("/reviews",authMiddleware,userController.addReview)


module.exports=router



