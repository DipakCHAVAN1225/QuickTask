const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  try {

    let token;

    // Read token from cookie
    if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    // If no token in cookie
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided."
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user to request
    req.user = {
      id: decoded.id,
      role: decoded.role,
      email: decoded.email
    };

    next();

  } catch (error) {

    console.log("Token verification failed:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired token"
    });

  }
};

module.exports = authMiddleware;