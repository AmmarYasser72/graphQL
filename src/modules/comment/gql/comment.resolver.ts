import { type PostReaction } from "../../../shared";
import { isPopulatedDocument, parseGraphqlInput, toAttachment, toDateString, toObjectIdString, toReaction, toUser } from "../../graphql/graphql.utils";
import { requireGraphqlAuth, type GraphqlContext } from "../../graphql/graphql.context";
import CommentService from "../comment.service";
import { commentReactionSchema, createCommentSchema, updateCommentSchema } from "../comment.validation";

interface CommentIdArgs {
    commentId: string;
}

interface IdArgs {
    id: string;
}

interface CommentsArgs {
    postId: string;
}

interface CreateCommentArgs extends CommentsArgs {
    parentId?: string;
    input: Record<string, unknown>;
}

interface UpdateCommentArgs extends CommentIdArgs {
    input: Record<string, unknown>;
}

interface ReactionArgs extends CommentIdArgs {
    reaction: PostReaction;
}

export const commentResolvers = {
    Comment: {
        id: (comment: any) => toObjectIdString(comment),
        postId: (comment: any) => toObjectIdString(comment.postId),
        userId: (comment: any) => toObjectIdString(comment.userId),
        user: (comment: any) => (isPopulatedDocument(comment.userId) ? toUser(comment.userId) : null),
        parentId: (comment: any) => (comment.parentId ? toObjectIdString(comment.parentId) : null),
        attachments: (comment: any) => (comment.attachments ?? []).map(toAttachment),
        reactions: (comment: any) => (comment.reactions ?? []).map(toReaction),
        replies: (comment: any) => comment.replies ?? [],
        createdAt: (comment: any) => toDateString(comment.createdAt),
        updatedAt: (comment: any) => toDateString(comment.updatedAt),
    },
    Query: {
        comments: async (_parent: unknown, { postId }: CommentsArgs) => await CommentService.getCommentsByPostId(postId),
        comment: async (_parent: unknown, { id }: IdArgs) => await CommentService.getCommentById(id),
    },
    Mutation: {
        createComment: async (_parent: unknown, { postId, parentId, input }: CreateCommentArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            const createCommentDTO = parseGraphqlInput(createCommentSchema.body, input);

            return await CommentService.createComment(createCommentDTO, user, postId, parentId);
        },
        toggleCommentReaction: async (_parent: unknown, { commentId, reaction }: ReactionArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            const { reaction: parsedReaction } = parseGraphqlInput<{ reaction: PostReaction }>(commentReactionSchema.body, { reaction });
            const status = await CommentService.toggleReaction(commentId, user._id.toString(), parsedReaction);

            return { message: `Reaction ${status} successfully` };
        },
        updateComment: async (_parent: unknown, { commentId, input }: UpdateCommentArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            const updateCommentDTO = parseGraphqlInput(updateCommentSchema.body, input);
            await CommentService.updateComment(commentId, user, updateCommentDTO);

            return { message: "Comment updated successfully" };
        },
        deleteComment: async (_parent: unknown, { commentId }: CommentIdArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            await CommentService.deleteComment(commentId, user);

            return { message: "Comment deleted successfully" };
        },
        hardDeleteComment: async (_parent: unknown, { commentId }: CommentIdArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            await CommentService.hardDeleteComment(commentId, user);

            return { message: "Comment hard deleted successfully" };
        },
    },
};
