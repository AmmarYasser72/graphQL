import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";
import { devConfig } from "../config/dev.config";

type FcmPayload = {
    title: string;
    body: string;
    data?: Record<string, unknown>;
};

class FcmService {
    private initialized = false;

    private init = () => {
        if (this.initialized || getApps().length) {
            this.initialized = true;
            return true;
        }

        if (!devConfig.FCM_PROJECT_ID || !devConfig.FCM_CLIENT_EMAIL || !devConfig.FCM_PRIVATE_KEY) return false;

        initializeApp({
            credential: cert({
                projectId: devConfig.FCM_PROJECT_ID,
                clientEmail: devConfig.FCM_CLIENT_EMAIL,
                privateKey: devConfig.FCM_PRIVATE_KEY,
            }),
        });

        this.initialized = true;
        return true;
    };

    private stringifyData = (data?: Record<string, unknown>) => {
        if (!data) return undefined;

        return Object.entries(data).reduce<Record<string, string>>((acc, [key, value]) => {
            acc[key] = typeof value === "string" ? value : JSON.stringify(value);
            return acc;
        }, {});
    };

    sendToTokens = async (tokens: string[], payload: FcmPayload) => {
        const uniqueTokens = [...new Set(tokens.filter(Boolean))];
        if (!uniqueTokens.length) return { successCount: 0, failureCount: 0, skipped: true };
        if (!this.init()) return { successCount: 0, failureCount: 0, skipped: true };

        const response = await getMessaging().sendEachForMulticast({
            tokens: uniqueTokens,
            notification: {
                title: payload.title,
                body: payload.body,
            },
            data: this.stringifyData(payload.data),
        });

        return {
            successCount: response.successCount,
            failureCount: response.failureCount,
            skipped: false,
        };
    };
}

export default new FcmService();
