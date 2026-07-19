import { ObjectId } from "mongoose";
import { IAttachment } from "../shared";

export interface IStory {
    _id: ObjectId;
    userId: ObjectId;
    content?: string;
    attachments?: IAttachment[];
    viewers: ObjectId[];
    expiresAt: Date;
    isDeleted: boolean;
    deletedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}
