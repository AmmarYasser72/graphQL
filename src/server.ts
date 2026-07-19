import { devConfig } from "./config/dev.config";
import bootstrap from "./app";
import { initSocket } from "./socket";
import { Server as HttpServer } from "http";
import mongoose from "mongoose";

const PORT: string | number = devConfig.PORT || 5000;

const startServer = async () => {
    const app = await bootstrap();

    const server: HttpServer = app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });

    initSocket(server);

    const shutdown = async () => {
        server.close(async () => {
            await mongoose.connection.close();
            process.exit(0);
        });
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
};

startServer().catch((err) => {
    console.error("Failed to start server", err);
    process.exit(1);
});
