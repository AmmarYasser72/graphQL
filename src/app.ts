import express from "express";
import { apiLimiter, errorHandler, notFound, unifyResponse } from "./middlewares";
import helmet from "helmet";
import { authRouter, commentRouter, notificationRouter, postRouter, storyRouter, userRouter } from "./modules";
import { connectDB } from "./db";
import cors from "cors";
import { mountGraphqlServer } from "./server/graphql";

const bootstrap = async (): Promise<express.Application> => {
    const app: express.Application = express();
    app.use(express.json());

    // Apply rate limiting middleware to all requests
    app.use(apiLimiter);
    // Helmet
    app.use(helmet());

    // Connect to Database
    await connectDB();

    await mountGraphqlServer(app);

    // Unifying response middleware
    app.use(unifyResponse)

    // Apply cors middleware
    app.use(cors({ origin: "*" }));

    // Define routes for its corresponding router of each module
    app.get("/health", (req, res) => {
        res.status(200).json({ status: "ok", uptime: process.uptime(), timestamp: new Date().toISOString() });
    });
    app.use("/auth", authRouter);
    app.use("/user", userRouter);
    app.use("/post", postRouter);
    app.use("/comment", commentRouter);
    app.use("/story", storyRouter);
    app.use("/notification", notificationRouter);

    // Handle 404 - Keep this as the last route
    app.use("{/*demo}", notFound);

    // Error handling middleware - Keep this as the last piece of middleware
    app.use(errorHandler);

    return app;
};

export default bootstrap;
