import z from "zod";
import { PostReaction } from "../../shared";
import { CreateCommentDto, UpdateCommentDto } from "./dtos";

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid comment ID");
const attachmentSchema = z.object({
    url: z.string().url("Invalid attachment URL"),
}).strict();

const commentBodySchema = z.object({
    content: z.string().min(1, "Content cannot be empty").max(500, "Content cannot exceed 500 characters").trim().optional(),
    attachments: z.array(attachmentSchema).optional(),
}).strict().refine((data) => Boolean(data.content) || Boolean(data.attachments?.length), {
    message: "Comment content or attachments are required",
});

export const createCommentSchema = {
    body: commentBodySchema as unknown as z.ZodType<CreateCommentDto>,
};

export const updateCommentSchema = {
    body: commentBodySchema as unknown as z.ZodType<UpdateCommentDto>,
};

export const commentIdParamSchema = {
    params: z.object({
        id: objectIdSchema,
    }),
};

export const replyParamSchema = {
    params: z.object({
        commentId: objectIdSchema,
    }),
};

export const commentReactionSchema = {
    params: z.object({
        id: objectIdSchema,
    }),
    body: z.object({
        reaction: z.enum(PostReaction),
    }).strict(),
};
