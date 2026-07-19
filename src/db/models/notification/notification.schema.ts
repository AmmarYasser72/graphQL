import { Schema } from "mongoose";
import { INotification } from "../../../shared";

export const notificationSchema = new Schema<INotification>({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    body: {
        type: String,
        required: true,
        trim: true,
    },
    data: {
        type: Schema.Types.Mixed,
    },
    audience: {
        type: String,
        enum: ["all", "user"],
        default: "all",
    },
    recipientId: {
        type: Schema.Types.ObjectId,
        ref: "User",
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    readBy: [{
        type: Schema.Types.ObjectId,
        ref: "User",
    }],
    delivery: {
        successCount: { type: Number, default: 0 },
        failureCount: { type: Number, default: 0 },
        skipped: { type: Boolean, default: true },
    },
    isDeleted: {
        type: Boolean,
        default: false,
        index: true,
    },
    deletedAt: Date,
}, { timestamps: true });
