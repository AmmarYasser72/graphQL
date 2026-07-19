import { Schema } from "mongoose";
import { UserProvider, UserGender, UserRole, IUser } from "../../../shared";
import { getSoftDeletedAt, isSoftDeleteUpdate } from "../common";

const getRegisteredModel = (query: any, modelName: string) => query.model.db.models[modelName];

const cleanupUserReferences = async (query: any, userId: unknown) => {
    await query.model.updateMany({}, { $pull: { friends: userId, blocked: userId } });

    const Request = getRegisteredModel(query, "Request");
    if (Request) await Request.deleteMany({ $or: [{ sender: userId }, { receiver: userId }] });
};

const softDeleteUserChildren = async (query: any, userId: unknown, deletedAt: Date) => {
    const Post = getRegisteredModel(query, "Post");
    const Comment = getRegisteredModel(query, "Comment");
    const Story = getRegisteredModel(query, "Story");
    const Notification = getRegisteredModel(query, "Notification");

    if (Post) {
        const posts = await Post.find({ userId, isDeleted: { $ne: true } }).select("_id");
        for (const post of posts) {
            await Post.findOneAndUpdate({ _id: post._id }, { $set: { isDeleted: true, deletedAt } });
        }
    }

    if (Comment) {
        const comments = await Comment.find({ userId, isDeleted: { $ne: true } }).select("_id");
        for (const comment of comments) {
            await Comment.findOneAndUpdate({ _id: comment._id }, { $set: { isDeleted: true, deletedAt } });
        }
    }

    if (Story) await Story.updateMany({ userId, isDeleted: { $ne: true } }, { $set: { isDeleted: true, deletedAt } });
    if (Notification) {
        await Notification.updateMany(
            { $or: [{ createdBy: userId }, { recipientId: userId }], isDeleted: { $ne: true } },
            { $set: { isDeleted: true, deletedAt } },
        );
    }
};

const hardDeleteUserChildren = async (query: any, userId: unknown) => {
    const Post = getRegisteredModel(query, "Post");
    const Comment = getRegisteredModel(query, "Comment");
    const Story = getRegisteredModel(query, "Story");
    const Notification = getRegisteredModel(query, "Notification");

    if (Post) {
        const posts = await Post.find({ userId }).select("_id");
        for (const post of posts) {
            await Post.deleteOne({ _id: post._id });
        }
    }

    if (Comment) {
        const comments = await Comment.find({ userId }).select("_id");
        for (const comment of comments) {
            await Comment.deleteOne({ _id: comment._id });
        }
    }

    if (Story) await Story.deleteMany({ userId });
    if (Notification) await Notification.deleteMany({ $or: [{ createdBy: userId }, { recipientId: userId }] });
};

export const userSchema = new Schema<IUser>(
    {
        firstName: {
            type: String,
            required: true,
        },
        lastName: {
            type: String,
        },
        email: {
            type: String,
            required: true,
            unique: true,
        },
        password: {
            type: String,
            required: function (): boolean {
                return this.provider === UserProvider.local;
            },
        },
        age: {
            type: Number,
        },
        bio: {
            type: String,
            trim: true,
            maxlength: 160,
        },
        gender: {
            type: Number,
            enum: UserGender,
            default: UserGender.male,
        },
        profilePicture: String,
        coverPicture: String,
        role: {
            type: Number,
            enum: UserRole,
            default: UserRole.user,
        },
        provider: {
            type: Number,
            enum: UserProvider,
            default: UserProvider.local,
        },
        confirmed: {
            type: Boolean,
            default: false,
        },
        otp: String,
        otpExpiration: Date,
        friends: [{
            type: Schema.Types.ObjectId,
            ref: 'User',
        }],
        blocked: [{
            type: Schema.Types.ObjectId,
            ref: 'User',
        }],
        fcmTokens: [{
            type: String,
        }],
        isDeleted: {
            type: Boolean,
            default: false,
            index: true,
        },
        deletedAt: Date,
    },
    {
        timestamps: true,
        strict: true,
        id: false,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    },
);

userSchema.virtual("username").set(function(value) {
    const [firstName, lastName] = value.split(' ');
    if (!lastName) {
        this.set({ firstName, lastName: '' });
    }
    this.set({ firstName, lastName });
}).get(function() {
    if (!this.lastName) {
        return this.firstName;
    }
    return `${this.firstName} ${this.lastName}`;
});

userSchema.pre("findOneAndUpdate", async function (next) {
    if (!isSoftDeleteUpdate(this.getUpdate())) return next();

    const user = await this.model.findOne(this.getFilter()).select("_id");
    if (user) {
        const deletedAt = getSoftDeletedAt(this.getUpdate());
        await softDeleteUserChildren(this, user._id, deletedAt);
        await cleanupUserReferences(this, user._id);
    }

    next();
});

userSchema.pre("deleteOne", { query: true, document: false }, async function (next) {
    const filter = typeof this.getFilter == "function" ? this.getFilter() : {};
    const user = await this.model.findOne(filter).select("_id");
    if (user) {
        await hardDeleteUserChildren(this, user._id);
        await cleanupUserReferences(this, user._id);
    }

    next();
});
