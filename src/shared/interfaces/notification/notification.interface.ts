import { Types } from "mongoose";

export interface INotificationDelivery {
    successCount: number;
    failureCount: number;
    skipped: boolean;
}

export interface INotification {
    _id: Types.ObjectId;
    title: string;
    body: string;
    data?: Record<string, unknown>;
    audience: "all" | "user";
    recipientId?: Types.ObjectId;
    createdBy: Types.ObjectId;
    readBy: Types.ObjectId[];
    delivery?: INotificationDelivery;
    isDeleted: boolean;
    deletedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}
