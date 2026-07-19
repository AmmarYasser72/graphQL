import { Schema } from "mongoose";
import { IComment } from "../../../shared";
import { attachmentSchema, getSoftDeletedAt, isSoftDeleteUpdate, reactionSchema } from "../common";

const softDeleteReplies = async (model: any, parentId: unknown, deletedAt: Date) => {
    const replies = await model.find({ parentId, isDeleted: { $ne: true } }).select("_id");
    for (const reply of replies) {
        await model.updateOne({ _id: reply._id }, { $set: { isDeleted: true, deletedAt } });
        await softDeleteReplies(model, reply._id, deletedAt);
    }
};

const hardDeleteReplies = async (model: any, parentId: unknown) => {
    const replies = await model.find({ parentId }).select("_id");
    for (const reply of replies) {
        await model.deleteOne({ _id: reply._id });
    }
};

export const commentSchema = new Schema<IComment>({
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    postId: {
        type: Schema.Types.ObjectId,
        ref: "Post",
        required: true
    },
    parentId: Schema.Types.ObjectId,
    content: {
        type: String,
        required: function(): boolean {
            return !this.attachments?.length;
        },
        trim: true,
    },
    reactions: [reactionSchema],
    attachments: [attachmentSchema],
    isDeleted: {
        type: Boolean,
        default: false,
        index: true,
    },
    deletedAt: Date,
}, { toJSON: { virtuals: true }, toObject: { virtuals: true }, timestamps: true });

commentSchema.virtual("replies", {
    ref: "Comment",
    localField: "_id",
    foreignField: "parentId"
});

commentSchema.pre("findOneAndUpdate", async function (next) {
    if (!isSoftDeleteUpdate(this.getUpdate())) return next();

    const comment = await this.model.findOne(this.getFilter()).select("_id");
    if (comment) await softDeleteReplies(this.model, comment._id, getSoftDeletedAt(this.getUpdate()));

    next();
});

commentSchema.pre("deleteOne", { query: true, document: false }, async function (next) {
    const filter = typeof this.getFilter == "function" ? this.getFilter() : {};
    await hardDeleteReplies(this.model, filter._id);
    next();
});
