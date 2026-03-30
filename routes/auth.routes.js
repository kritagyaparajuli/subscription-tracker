import { Router } from "express";
import { signIn, signOut, signUp } from "../controllers/auth.controller.js";

const authRouter = Router();

// authRouter.post("/sign-up", (req, res) => {
//   // Handle user sign-up logic here
//   res.send("User signed up successfully!");
// });

authRouter.post("/sign-up", signUp);

authRouter.post("/sign-in", signIn);

authRouter.post("/sign-out", signOut);

export default authRouter;
