import { UpdateResult } from "mongoose";
import { IComment } from "../../shared";
import { PostReaction } from "../../shared";
import { Comment } from "../models";
import { AbstractRepository } from "./abstract.repository";

export class CommentRepository extends AbstractRepository<IComment> {
    constructor() {
        super(Comment)
    }

    async addReaction({ commentId, userId, reaction }: { commentId: string; userId: string; reaction: PostReaction }): Promise<UpdateResult> {
        return await this.model.updateOne({ _id: commentId }, { $push: { reactions: { userId, reaction } } });
    }

    async updateReaction({ commentId, userId, reaction }: { commentId: string; userId: string; reaction: PostReaction }): Promise<UpdateResult> {
        return await this.model.updateOne({ _id: commentId, "reactions.userId": userId }, { $set: { "reactions.$.reaction": reaction } });
    }

    async removeReaction({ commentId, userId, reaction }: { commentId: string; userId: string; reaction: PostReaction }): Promise<UpdateResult> {
        return await this.model.updateOne({ _id: commentId }, { $pull: { reactions: { userId, reaction } } });
    }
}
