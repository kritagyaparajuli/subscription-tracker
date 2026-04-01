import { workflowClient } from "../config/upstash.js";
import Subscription from "../models/subscription.model.js";
import { SERVER_URL } from "../config/env.js";

export const createSubscription = async (req, res, next) => {
  try {
    const subscription = await Subscription.create({
      ...req.body,
      user: req.user._id,
    });

    const workflowRunId = await workflowClient.trigger({
      url: `${SERVER_URL}/api/v1/workflows/subscription/reminder`,
      body: {
        subscriptionId: subscription._id,
      },
    });

    console.log("Workflow triggered with ID:", workflowRunId);

    res.status(201).json({
      success: true,
      message: "Subscription created successfully!",
      data: subscription,
      workflowRunId: workflowRunId, // Include the workflow run ID in the response for reference
    });
  } catch (error) {
    next(error);
  }
};

export const getUserSubscriptions = async (req, res, next) => {
  try {
    if (req.user.id !== req.params.id) {
      const error = new Error(`Forbidden!`);
      error.statusCode = 403;
      throw error; // can't access other user's subscriptions
    }
    const subscriptions = await Subscription.find({ user: req.params.id });
    res.status(200).json({
      success: true,
      message: "Subscriptions retrieved successfully!",
      data: subscriptions,
    });
  } catch (error) {
    next(error);
  }
};
