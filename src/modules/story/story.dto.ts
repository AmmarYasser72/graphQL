import { IAttachment } from "../../shared";

export interface CreateStoryDTO {
    content?: string;
    attachments?: IAttachment[];
}
