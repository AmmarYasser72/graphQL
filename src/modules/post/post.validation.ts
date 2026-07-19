import z from "zod";
import { PostReaction } from "../../shared";
import { CreatePostDTO, UpdatePostDTO } from "./post.dto";

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid post ID");
const attachmentSchema = z.object({
    url: z.string().url("Invalid attachment URL"),
}).strict();

const postBodySchema = z.object({
    content: z.string().min(1, "Content cannot be empty").max(500, "Content cannot exceed 500 characters").trim().optional(),
    attachments: z.array(attachmentSchema).optional(),
}).strict().refine((data) => Boolean(data.content) || Boolean(data.attachments?.length), {
    message: "Post content or attachments are required",
});

export const createPostSchema = {
    body: postBodySchema as unknown as z.ZodType<CreatePostDTO>,
};

export const updatePostSchema = {
    body: postBodySchema as unknown as z.ZodType<UpdatePostDTO>,
};

export const postIdParamSchema = {
    params: z.object({
        postId: objectIdSchema,
    }),
};

export const profilePostsParamSchema = {
    params: z.object({
        userId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid user ID"),
    }),
};

export const postReactionSchema = {
    params: z.object({
        postId: objectIdSchema,
    }),
    body: z.object({
        reaction: z.enum(PostReaction),
    }).strict(),
};
