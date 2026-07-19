import { config } from "dotenv";

config({ path: "./.env" });

const normalizePrivateKey = (key?: string): string | undefined => {
    return key?.replace(/\\n/g, "\n");
};

export const devConfig = {
    NODE_ENV: process.env.NODE_ENV || "development",
    PORT: process.env.PORT || "5000",
    MONGO_URI: process.env.MONGO_URI,
    SALT_ROUNDS: process.env.SALT_ROUNDS || "10",
    EMAIL: process.env.EMAIL,
    PASSWORD: process.env.PASSWORD,
    ADMIN_ACCESS_JWT_SECRET: process.env.ADMIN_ACCESS_JWT_SECRET,
    USER_ACCESS_JWT_SECRET: process.env.USER_ACCESS_JWT_SECRET,
    GRAPHQL_PATH: process.env.GRAPHQL_PATH || "/graphql",
    FCM_PROJECT_ID: process.env.FCM_PROJECT_ID,
    FCM_CLIENT_EMAIL: process.env.FCM_CLIENT_EMAIL,
    FCM_PRIVATE_KEY: normalizePrivateKey(process.env.FCM_PRIVATE_KEY),
};
