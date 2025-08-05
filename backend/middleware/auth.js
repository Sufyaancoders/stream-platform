const User = require('../models/user');
const jwt = require('jsonwebtoken');

const protectRoute = async (req, res, next) => {
  const token = req.cookies.jwt; // Get the JWT from cookies

  if (!token) {
    return res.status(401).json({ message: "Unauthorized access" });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    req.user = await User.findById(decoded.userId).select("-password");
    
    if (!req.user) {
      return res.status(401).json({ message: "User not found" });
    }
    
    next();
  } catch (error) {
    console.error("Error verifying token:", error);
    return res.status(401).json({ message: "Unauthorized access" });
  }
};

module.exports = { protectRoute };
