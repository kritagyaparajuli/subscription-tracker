import { Router } from "express";
import authorize from "../middlewares/auth.middleware.js";
import {
  createSubscription,
  getUserSubscriptions,
} from "../controllers/subscription.controller.js";

const subscriptionsRouter = Router();

subscriptionsRouter.get("/", (req, res) =>
  res.send({ title: "GET all subscriptions" }),
);

subscriptionsRouter.get("/:id", authorize, getUserSubscriptions);

subscriptionsRouter.post("/", authorize, createSubscription);

subscriptionsRouter.put("/:id", (req, res) =>
  res.send({ title: "UPDATE subscription by ID" }),
);

subscriptionsRouter.delete("/:id", (req, res) =>
  res.send({ title: "DELETE subscription by ID" }),
);

subscriptionsRouter.get("/user/:id", (req, res) =>
  res.send({ title: "GET subscriptions for a user" }),
);

subscriptionsRouter.put("/:id/cancel", (req, res) =>
  res.send({ title: "CANCEL subscription!" }),
);

subscriptionsRouter.get("/upcoming-renewals", (req, res) =>
  res.send({ title: "GET upcoming renewals" }),
);

export default subscriptionsRouter;
