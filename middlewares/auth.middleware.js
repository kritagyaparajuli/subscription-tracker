import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/env.js";
import User from "../models/users.model.js";

const authorize = async (req, res, next) => {
  try {
    const unauthorizedError = new Error("Unauthorized!");
    unauthorizedError.statusCode = 401;

    let token;
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }
    if (!token) {
      throw unauthorizedError;
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!decoded || !user) {
      throw unauthorizedError;
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

export default authorize;
