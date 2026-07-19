import { type PostReaction } from "../../../shared";
import { isPopulatedDocument, parseGraphqlInput, toAttachment, toDateString, toObjectIdString, toReaction, toUser } from "../../graphql/graphql.utils";
import { requireGraphqlAdmin, requireGraphqlAuth, type GraphqlContext } from "../../graphql/graphql.context";
import PostService from "../post.service";
import { createPostSchema, postReactionSchema, updatePostSchema } from "../post.validation";

interface PostIdArgs {
    postId: string;
}

interface IdArgs {
    id: string;
}

interface ProfilePostsArgs {
    userId: string;
}

interface CreatePostArgs {
    input: Record<string, unknown>;
}

interface UpdatePostArgs extends PostIdArgs {
    input: Record<string, unknown>;
}

interface ReactionArgs extends PostIdArgs {
    reaction: PostReaction;
}

export const postResolvers = {
    Post: {
        id: (post: any) => toObjectIdString(post),
        userId: (post: any) => toObjectIdString(post.userId),
        user: (post: any) => (isPopulatedDocument(post.userId) ? toUser(post.userId) : null),
        attachments: (post: any) => (post.attachments ?? []).map(toAttachment),
        reactions: (post: any) => (post.reactions ?? []).map(toReaction),
        comments: (post: any) => post.comments ?? [],
        createdAt: (post: any) => toDateString(post.createdAt),
        updatedAt: (post: any) => toDateString(post.updatedAt),
    },
    Query: {
        posts: async (_parent: unknown, _args: unknown, context: GraphqlContext) => {
            requireGraphqlAuth(context);
            return await PostService.getPosts();
        },
        post: async (_parent: unknown, { id }: IdArgs) => await PostService.getPost(id),
        newsFeed: async (_parent: unknown, _args: unknown, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            return await PostService.getNewsFeed(user);
        },
        profilePosts: async (_parent: unknown, { userId }: ProfilePostsArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            return await PostService.getProfilePosts(userId, user);
        },
        dashboard: async (_parent: unknown, _args: unknown, context: GraphqlContext) => {
            requireGraphqlAdmin(context);
            return await PostService.getDashboard();
        },
    },
    Mutation: {
        createPost: async (_parent: unknown, { input }: CreatePostArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            const createPostDTO = parseGraphqlInput(createPostSchema.body, input);

            return await PostService.createPost(createPostDTO, user);
        },
        togglePostReaction: async (_parent: unknown, { postId, reaction }: ReactionArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            const { reaction: parsedReaction } = parseGraphqlInput<{ reaction: PostReaction }>(postReactionSchema.body, { reaction });
            const status = await PostService.toggleReaction(postId, user._id.toString(), parsedReaction);

            return { message: `Reaction ${status} successfully` };
        },
        updatePost: async (_parent: unknown, { postId, input }: UpdatePostArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            const updatePostDTO = parseGraphqlInput(updatePostSchema.body, input);
            await PostService.updatePost(postId, user, updatePostDTO);

            return { message: "Post updated successfully" };
        },
        deletePost: async (_parent: unknown, { postId }: PostIdArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            await PostService.deletePost(postId, user);

            return { message: "Post deleted successfully" };
        },
        hardDeletePost: async (_parent: unknown, { postId }: PostIdArgs, context: GraphqlContext) => {
            const user = requireGraphqlAuth(context);
            await PostService.hardDeletePost(postId, user);

            return { message: "Post hard deleted successfully" };
        },
    },
};
