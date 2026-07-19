import { IAttachment } from "../../../shared";

export interface CreateCommentDto {
    content?: string;
    attachments?: IAttachment[];
}

export interface UpdateCommentDto {
    content?: string;
    attachments?: IAttachment[];
}
