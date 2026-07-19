import { Schema } from "mongoose";
import { IStory } from "../../../shared";
import { attachmentSchema } from "../common";

export const storySchema = new Schema<IStory>({
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
    },
    content: {
        type: String,
        trim: true,
        maxlength: 500,
        required: function(): boolean {
            return !this.attachments?.length;
        },
    },
    attachments: [attachmentSchema],
    viewers: [{
        type: Schema.Types.ObjectId,
        ref: "User",
    }],
    expiresAt: {
        type: Date,
        required: true,
        index: { expires: 0 },
    },
    isDeleted: {
        type: Boolean,
        default: false,
        index: true,
    },
    deletedAt: Date,
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });
