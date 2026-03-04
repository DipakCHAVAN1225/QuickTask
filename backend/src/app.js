// this is app.js file here we create a server and connect to database and also define routes for our application

require('dotenv').config();
const express = require('express');
const cors=require('cors');
const app=express();
const connectDB=require("./config/db")
const authRoutes=require("./routes/auth.routes")
const cookieParser=require('cookie-parser');




// middlewares
app.use(express.json());
app.use(cors());
app.use(cookieParser());

// connect to database
connectDB()

// routes
app.use('/api/auth', authRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', environment: process.env.NODE_ENV });
});

module.exports = app;