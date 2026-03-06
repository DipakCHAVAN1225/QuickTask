
// /api/payments

// APIs

// POST   /api/payments/create-order
// POST   /api/payments/verify
// GET    /api/payments/booking/:bookingId
// GET    /api/payments/history

const paymentModule=require("../models/payment.model");

async function createOrder(req,res){
  try {
    const {bookingId,amount}=req.body;
    const payment=new paymentModule({
      booking:bookingId,
      amount
    });
    await payment.save();
    return res.status(200).json({
      success: true,
      message: "Payment order created successfully",
      data: payment
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message
    });
  }
}

async function verifyPayment(req,res){
  try {
    const {paymentId,status}=req.body;
    const payment=await paymentModule.findById(paymentId);
    if(!payment){
      return res.status(404).json({
        success: false,
        message: "Payment not found"
      });
    }
    payment.status=status;
    await payment.save();
    return res.status(200).json({
      success: true,
      message: "Payment status updated successfully",
      data: payment
    })
  } catch(error){
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message
    });
  }
}

async function getPaymentByBooking(req,res){
  try {
    const bookingId=req.params.bookingId;
    const payment=await paymentModule.findOne({ booking: bookingId });
    if(!payment){
      return res.status(404).json({
        success: false,
        message: "Payment not found for this booking"
      });
    }
    return res.status(200).json({
      success: true,
      message: "Payment details retrieved successfully",
      data: payment
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message
    });
  }
}

async function paymentHistory(req,res){
  try {
    const userId=req.user.id;
    const payments=await paymentModule.find({ user: userId }).populate('booking');
    return res.status(200).json({
      success: true,
      message: "Payment history retrieved successfully",
      data: payments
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
  createOrder,
  verifyPayment,
  getPaymentByBooking,
  paymentHistory,
}