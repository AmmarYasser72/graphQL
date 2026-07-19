import { ObjectId } from "mongoose";
import { IAttachment, IReaction } from "../shared";

export interface IPost {
    _id: ObjectId;
    userId: ObjectId;
    content?: string;
    attachments?: IAttachment[];
    reactions: IReaction[];
    isDeleted: boolean;
    deletedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}
