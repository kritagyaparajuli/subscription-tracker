import express from "express";
import { PORT } from "./config/env.js";
// import { NODE_ENV } from './config/env.js';
import usersRouter from "./routes/users.routes.js";
import authRouter from "./routes/auth.routes.js";
import subscriptionsRouter from "./routes/subscriptions.routes.js";
import workflowRouter from "./routes/workflow.routes.js";
import connectToDatabase from "./database/mongodb.js";
import errorMiddleware from "./middlewares/error.middleware.js";
import cookieParser from "cookie-parser";
import { arcjetMiddleware } from "./middlewares/arcjet.middleware.js";

const app = express();

// 1. Body parsing middlewares first
app.use(express.json()); // parses incoming requests with JSON body (e.g. req.body from Postman/frontend)
app.use(express.urlencoded({ extended: false })); // parses URL-encoded form data (e.g. HTML form submissions)
app.use(cookieParser()); // parses cookies from request headers, makes them available on req.cookies
app.use(arcjetMiddleware); // Apply ARCJET middleware to all routes (can be customized to specific routes if needed)

// 2. Routes
app.use("/api/v1/users", usersRouter);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/subscriptions", subscriptionsRouter);
app.use("/api/v1/workflows", workflowRouter);

app.get("/", (req, res) => {
  res.send("Welcome To Subscription Tracking API!");
});

// 3. Error Middlewares LAST
app.use(errorMiddleware);

// 4. Start the server and connect to the database
connectToDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error(`Failed to connect to database: ${error.message}`);
    process.exit(1);
  });

export default app;
