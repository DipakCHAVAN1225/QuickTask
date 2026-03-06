// this is app.js file here we create a server and connect to database and also define routes for our application

require('dotenv').config();
const express = require('express');
const cors=require('cors');
const app=express();
const connectDB=require("./config/db")
const cookieParser=require('cookie-parser');

// routes
const authRoutes=require("./routes/auth.routes")
const userRoutes=require("./routes/user.routes")
const providerRoutes=require("./routes/Provider.routes")
const categoryRoutes=require("./routes/category.routes")
const servicesRoutes=require("./routes/services.routes")
const bookingRoutes=require("./routes/Bookings.routes")
const reviewRoutes=require("./routes/review.routes")
const paymentRoutes=require("./routes/payment.routes")




// middlewares
app.use(express.json());
app.use(cors());
app.use(cookieParser());

// connect to database
connectDB()

// routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/providers', providerRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/services', servicesRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/payments', paymentRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', environment: process.env.NODE_ENV });
});

module.exports = app;