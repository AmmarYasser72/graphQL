import { IAttachment } from "../../shared";

export interface CreatePostDTO {
    content?: string;
    attachments?: IAttachment[];
}

export interface UpdatePostDTO {
    content?: string;
    attachments?: IAttachment[];
}
