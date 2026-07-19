import z from "zod";
import { CreateStoryDTO } from "./story.dto";

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid ID");
const attachmentSchema = z.object({
    url: z.string().url("Invalid attachment URL"),
}).strict();

export const createStorySchema = {
    body: z.object({
        content: z.string().min(1, "Content cannot be empty").max(500, "Content cannot exceed 500 characters").trim().optional(),
        attachments: z.array(attachmentSchema).optional(),
    }).strict().refine((data) => Boolean(data.content) || Boolean(data.attachments?.length), {
        message: "Story content or attachments are required",
    }) as unknown as z.ZodType<CreateStoryDTO>,
};

export const storyIdParamSchema = {
    params: z.object({
        storyId: objectIdSchema,
    }),
};

export const storyProfileParamSchema = {
    params: z.object({
        userId: objectIdSchema,
    }),
};
