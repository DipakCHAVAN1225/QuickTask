
// backend/routes/providers.js
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/Auth.middleware");
const providerController = require("../controller/provider.controller");


// create provider profile
router.post("/create-profile", authMiddleware, providerController.createProviderProfile);

// get provider profile
router.get("/profile", authMiddleware, providerController.providerProfile);

// update provider profile
router.put("/update-profile", authMiddleware, providerController.updateProviderProfile);

// provider dashboard
router.get("/dashboard", authMiddleware, providerController.providerDashboard);

// provider bookings
router.get("/bookings", authMiddleware, providerController.providerBookings);

// availability status
router.put("/availability", authMiddleware, providerController.availabilityStatus);

module.exports = router;