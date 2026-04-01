import { createRequire } from "module";
import dayjs from "dayjs";
import Subscription from "../models/subscription.model.js";

const require = createRequire(import.meta.url);

const { serve } = require("@upstash/workflow/express");

const REMINDERS = [7, 5, 2, 1];

export const sendReminders = serve(async (context) => {
  console.log("Workflow executed with context:", context);
  // Here you would add the logic to send reminders, e.g.:
  // - Fetch users with upcoming subscription renewals from your database
  // - Send reminder emails or notifications to those users
  const { subscriptionId } = context.requestPayload; // Example of accessing data passed to the workflow`
  const subscription = await fetchSubscription(context, subscriptionId); // Replace with your actual data fetching logic

  if (!subscription || subscription.status !== "active") {
    console.log(
      `No active subscription found for ID: ${subscriptionId}. Stopping workflow.`,
    );
    return;
  }

  const renewalDate = dayjs(subscription.renewalDate);

  if (renewalDate.isBefore(dayjs())) {
    console.log(
      `Subscription renewal date has passed for ID: ${subscriptionId}. Stopping workflow.`,
    );
    return;
  }
  for (const daysBefore of REMINDERS) {
    const reminderDate = renewalDate.subtract(daysBefore, "day"); // renewal date wiil be ex: feb 21, reminder date will be feb 14, 16, 19, 20
    if (reminderDate.isAfter(dayjs())) {
      await sleepUntilReminder(
        context,
        `Reminder is set for ${daysBefore} days before renewal date`,
        reminderDate,
      );
      await triggerReminder(
        context,
        `Reminder: ${daysBefore} days before renewal date for subscription`,
        daysBefore,
      );
    }
  }
});

const fetchSubscription = async (context, subscriptionId) => {
  return await context.run("getSubscription", async () => {
    return Subscription.findById(subscriptionId).populate("user", "email name");
  });
};

const sleepUntilReminder = async (context, label, date) => {
  console.log(`Sleeping until ${label} reminder: ${date.toISOString()}`);
  await context.sleepUntil(label, date.toDate());
};

const triggerReminder = async (context, label) => {
  return context.run(label, () => {
    console.log(`Triggering reminder: ${label} reminder)`);
  });
};
