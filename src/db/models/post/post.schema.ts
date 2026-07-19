import { Schema } from "mongoose";
import { IPost } from "../../../shared";
import { attachmentSchema, getSoftDeletedAt, isSoftDeleteUpdate, reactionSchema } from "../common";
import { Comment } from "../comment";

export const postSchema = new Schema<IPost>({
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    content: {
        type: String,
        required: function() {
            return !this.attachments?.length
        },
        trim: true
    },
    attachments: {
        type: [attachmentSchema],
    },
    reactions: {
        type: [reactionSchema],
    },
    isDeleted: {
        type: Boolean,
        default: false,
        index: true,
    },
    deletedAt: Date,
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

postSchema.virtual("comments", {
    ref: "Comment",
    localField: "_id",
    foreignField: "postId"
});

postSchema.pre("findOneAndUpdate", async function (next) {
    if (!isSoftDeleteUpdate(this.getUpdate())) return next();

    const post = await this.model.findOne(this.getFilter()).select("_id");
    if (post) {
        await Comment.updateMany(
            { postId: post._id, isDeleted: { $ne: true } },
            { $set: { isDeleted: true, deletedAt: getSoftDeletedAt(this.getUpdate()) } },
        );
    }

    next();
});

postSchema.pre("deleteOne", { query: true, document: false }, async function (next) {
    const filter = typeof this.getFilter == "function" ? this.getFilter() : {};
    await Comment.deleteMany({ postId: filter._id });
    next();
});
