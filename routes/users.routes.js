import { Router } from "express";
import authorize from "../middlewares/auth.middleware.js";
import { getAllUsers, getUserById } from "../controllers/user.controller.js";

const usersRouter = Router();

usersRouter.get("/", authorize, getAllUsers);

usersRouter.get("/:id", authorize, getUserById);

usersRouter.post("/", (req, res) => res.send({ title: "CREATE a new user" }));

usersRouter.put("/:id", (req, res) => res.send({ title: "UPDATE user by ID" }));

usersRouter.delete("/:id", (req, res) =>
  res.send({ title: "DELETE user by ID" }),
);

export default usersRouter;
