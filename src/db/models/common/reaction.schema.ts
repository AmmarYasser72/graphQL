import { Schema } from "mongoose";
import { PostReaction } from "../../../shared";

export const reactionSchema = new Schema({
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    reaction: {
        type: String,
        enum: Object.values(PostReaction),
        default: PostReaction.like
    }
}, { timestamps: true });
