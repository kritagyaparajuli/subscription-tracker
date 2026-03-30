import mongoose from "mongoose";
import User from "../models/users.model.js";
import jwt from "jsonwebtoken";
import { JWT_SECRET, JWT_EXPIRES_IN } from "../config/env.js";
import bcrypt from "bcrypt";

export const signUp = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    //Logic for signing up a new user
    //Capturing the user input from the request body
    const { name, email, password } = req.body;

    if (password.length < 6) {
      const error = new Error("Password must be at least 6 characters long");
      throw error;
    }

    //Check if a user already exists with the same email
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      const error = new Error("User already exists with the same email");
      throw error;
    }

    //hash the password before saving the user to the database
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    //Create a new user document and save it to the database
    const newUsers = await User.create(
      [{ name, email, password: hashedPassword }],
      { session },
    );

    // const newUser = await User.create({name, email, password: hashedPassword});
    //{session} needs to be passed while doing create if array is being passed

    const token = jwt.sign({ userId: newUsers[0]._id }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });

    const userWithoutPassword = newUsers[0].toObject();
    delete userWithoutPassword.password;
    //Commit the transaction
    await session.commitTransaction();
    //End the session
    session.endSession();
    //Send a success response to the client
    res.status(201).json({
      success: true,
      message: "User signed up successfully!",
      data: {
        token: token,
        user: userWithoutPassword,
      },
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

export const signIn = async (req, res, next) => {
  try {
    //Logic for signing in an existing user
    const { email, password } = req.body;

    //Check if the user exists with the provided email
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      const error = new Error("Invalid email or password");
      error.statusCode = 404;
      throw error;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      throw error;
    }

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });

    res.status(200).json({
      success: true,
      message: "User signed in successfully!",
      data: {
        token: token,
        user: user,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const signOut = async (req, res, next) => {
  try {
    // In a JWT-based auth system, sign out is handled client-side
    // by removing the token from storage. However, we can implement
    // token blacklisting if needed.

    // For now, we'll send a success response indicating the client
    // should remove the token from their storage
    res.status(200).json({
      success: true,
      message:
        "User signed out successfully! Please remove the token from your storage.",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};
