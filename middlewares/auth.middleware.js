import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/env.js";
import User from "../models/users.model.js";

const authorize = async (req, res, next) => {
  try {
    let token;
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }
    
    if (!token) {
      const error = new Error("Unauthorized! Token missing.");
      error.statusCode = 401;
      throw error;
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Optional: Select everything except the password and internal version key (-__v).
    // This way, you don't accidentally pass sensitive information down the req object.
    const user = await User.findById(decoded.userId).select("-password -__v");

    if (!user) {
      const error = new Error("Unauthorized! User not found.");
      error.statusCode = 401;
      throw error;
    }

    req.user = user;
    next();
  } catch (error) {
    // Check if the error is specifically related to the JWT (e.g., token expired or malformed)
    // and assign a 401 status code so your generic error handler doesn't default to a 500.
    if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
      error.statusCode = 401;
    }
    
    next(error);
  }
};

export default authorize;
